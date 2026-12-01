"""Offline STEP tessellation using a Python runtime that can import FreeCAD."""
import argparse
import hashlib
import json
import math
import struct
from pathlib import Path
from tempfile import TemporaryDirectory
from datetime import datetime, timezone

PROFILES = {"preview": 0.5, "balanced": 0.15, "high": 0.04}


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def mesh_package(parts, output, source_hash, profile, runtime, source_unit):
    binary = bytearray()
    views, accessors, nodes, meshes, components = [], [], [], [], []
    overall = [[], [], []]
    for label, vertices, faces in parts:
        if not vertices or not faces:
            continue
        meters = [(x * .001, z * .001, -y * .001) for x, y, z in vertices]
        if not all(math.isfinite(value) for point in meters for value in point):
            raise ValueError("Geometry contains non-finite coordinates")
        indices = [i for face in faces for i in face]
        if any(len(face) != 3 or len(set(face)) != 3 for face in faces):
            raise ValueError("Geometry contains invalid triangle topology")
        if not indices or min(indices) < 0 or max(indices) >= len(meters):
            raise ValueError("Geometry references missing vertices")
        axes = list(zip(*meters))
        bounds = {"min": list(map(min, axes)), "max": list(map(max, axes))}
        for axis, values in enumerate(axes):
            overall[axis].extend([min(values), max(values)])
        for fmt, values, target in [
            ("f", [value for point in meters for value in point], 34962),
            ("I", indices, 34963),
        ]:
            chunk = struct.pack("<" + fmt * len(values), *values)
            views.append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(chunk), "target": target})
            binary.extend(chunk)
        position = len(accessors)
        accessors.extend([
            {"bufferView": len(views)-2, "componentType": 5126, "count": len(meters), "type": "VEC3", **bounds},
            {"bufferView": len(views)-1, "componentType": 5125, "count": len(indices), "type": "SCALAR"},
        ])
        node = len(nodes)
        name = label or f"Generated component {node + 1}"
        meshes.append({"primitives": [{"attributes": {"POSITION": position}, "indices": position+1}]})
        nodes.append({"name": name, "mesh": node})
        components.append({"id": f"component-{node+1}", "label": name, "nodeIndex": node, "triangles": len(faces), "bounds": bounds})
    if not nodes:
        raise ValueError("No tessellatable shape was found")
    gltf = {"asset": {"version": "2.0", "generator": "SIRTRUX STEP Converter"}, "scene": 0,
            "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes,
            "buffers": [{"byteLength": len(binary)}], "bufferViews": views, "accessors": accessors}
    payload = json.dumps(gltf, allow_nan=False).encode()
    payload += b" " * (-len(payload) % 4)
    model = struct.pack("<4sII", b"glTF", 2, 28+len(payload)+len(binary))
    model += struct.pack("<I4s", len(payload), b"JSON")+payload
    model += struct.pack("<I4s", len(binary), b"BIN\0")+binary
    if len(model) > 40 * 1024 * 1024:
        raise ValueError("GLB exceeds the Studio 40 MB upload limit. Select a coarser profile.")
    (output / "model.glb").write_bytes(model)
    manifest = {"schemaVersion": 1, "converterVersion": "2.2.0", "sourceFormat": "STEP",
                "sourceHash": source_hash, "freecadVersion": runtime,
                "convertedAt": datetime.now(timezone.utc).isoformat(), "sourceUnits": source_unit,
                "workingUnits": "mm", "exportUnits": "m", "scale": .001, "up": "Y", "profile": profile,
                "linearDeflectionMm": PROFILES[profile], "components": components, "model": "model.glb",
                "modelSha256": digest(output / "model.glb")}
    result = {"classification": "requires-owner-review", "boundsMeters": {"min": list(map(min, overall)),
              "max": list(map(max, overall))}, "triangleCount": sum(c["triangles"] for c in components),
              "limitations": ["Flat component instances with world-space transforms baked into vertices.",
                              "Native units are owner-declared. FreeCAD normalizes working geometry to millimetres.",
                              "Source colors, source hierarchy and CAD dimensional deviation are unverified."]}
    for name, value in [("manifest.json", manifest), ("validation.json", result)]:
        (output / name).write_text(json.dumps(value, indent=2, allow_nan=False)+"\n", encoding="utf-8")
    (output / "conversion-report.md").write_text(
        "# Conversion report\n\n" + "\n".join("- " + item for item in result["limitations"]) + "\n", encoding="utf-8")
    names = ("model.glb", "manifest.json", "validation.json", "conversion-report.md")
    (output / "checksums.sha256").write_text("".join(f"{digest(output/name)}  {name}\n" for name in names), encoding="utf-8")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("doctor", "convert", "validate"))
    parser.add_argument("--input", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--profile", choices=PROFILES, default="balanced")
    parser.add_argument("--source-unit", choices=("mm", "cm", "m", "in", "unknown"), default="unknown")
    args = parser.parse_args()
    if args.command == "validate":
        if not args.input or not args.input.is_dir():
            parser.error("validation requires --input pointing to the package directory")
        manifest = json.loads((args.input / "manifest.json").read_text(encoding="utf-8"))
        if manifest["model"] != "model.glb" or manifest["modelSha256"] != digest(args.input / "model.glb"):
            parser.error("model checksum mismatch")
        print("Model checksum verified. Engineering acceptance still requires owner review.")
        return
    try:
        import FreeCAD
        import Part
    except ImportError:
        parser.exit(2, "FreeCAD Python modules are unavailable in this interpreter. Configure a compatible FreeCAD runtime.\n")
    if args.command == "doctor":
        print("FreeCAD", ".".join(FreeCAD.Version()[:3]))
        return
    if not args.input or not args.input.is_file() or args.input.suffix.lower() not in (".step", ".stp"):
        parser.error("select an existing STEP or STP file")
    if not args.output or args.output.exists():
        parser.error("--output must be a new directory")
    shape = Part.read(str(args.input.resolve()))
    if shape.isNull():
        parser.error("FreeCAD returned an empty STEP shape")
    parts = []
    for solid in shape.Solids or [shape]:
        vertices, faces = solid.tessellate(PROFILES[args.profile])
        parts.append((None, [(v.x, v.y, v.z) for v in vertices], faces))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.output.parent) as temporary:
        package = Path(temporary) / "package"
        package.mkdir()
        result = mesh_package(parts, package, digest(args.input), args.profile, ".".join(FreeCAD.Version()[:3]), args.source_unit)
        package.rename(args.output)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
