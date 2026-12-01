import json
import struct
import tempfile
import unittest
from pathlib import Path
from convert import mesh_package, digest


class ConverterTests(unittest.TestCase):
    def test_packaging_converts_mm_to_y_up_metres_and_preserves_instances(self):
        with tempfile.TemporaryDirectory() as location:
            path = Path(location)
            vertices = [(0, 0, 0), (100, 0, 0), (0, 0, 200)]
            result = mesh_package([("A", vertices, [(0, 1, 2)]), ("B", vertices, [(0, 1, 2)])],
                                  path, "a" * 64, "balanced", "fixture", "mm")
            manifest = json.loads((path / "manifest.json").read_text())
            self.assertEqual(result["boundsMeters"]["max"], [0.1, 0.2, 0])
            self.assertEqual(result["triangleCount"], 2)
            self.assertEqual([c["nodeIndex"] for c in manifest["components"]], [0, 1])
            self.assertEqual(manifest["modelSha256"], digest(path / "model.glb"))
            data = (path / "model.glb").read_bytes()
            self.assertEqual(struct.unpack_from("<4sII", data), (b"glTF", 2, len(data)))

    def test_invalid_indices_are_rejected(self):
        with tempfile.TemporaryDirectory() as location:
            with self.assertRaises(ValueError):
                mesh_package([("A", [(0, 0, 0)], [(0, 1, 2)])],
                             Path(location), "a" * 64, "balanced", "fixture", "mm")
