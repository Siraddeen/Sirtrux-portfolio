# CAD assets and validation

Use an offline export workflow for AutoCAD and CATIA. Review the source files and create a distribution copy. Remove any geometry, annotations, file properties, references, or textures that are outside the approved scope. Export transferable geometry through a compatible tessellation workflow. Keep recognizable instance names and nested assembly nodes. Review exporter options for surface tolerance, normals, face winding, and reflected transforms.

Export glTF 2.0 using metres and Y up. Keep dependencies in the GLB or embed them in the glTF JSON. The build accepts self-contained exports up to 40 MB. Review polygon and texture counts on mobile. Treat the maximum size as a validation cap. Aim for smaller exports so mobile users do not have to wait for a large model. Capture WebP thumbnails from the export separately.

The viewer converts metres to millimetres for fixture-compatible scene coordinates. Displayed mesh bounds and point distances are approximate. Confirm scale against known distances in native CAD. Check revolute pivots, prismatic axes, initial pose, clearances, and sample poses before configuring a mechanism. Record verification only when there is evidence from the source geometry and review.

## Package metadata

The version-1 Zod schema in `src/engineering.ts` validates the model filename, units, coordinate axis, and optional stable node mappings. Nodes identify actual glTF node indices. The CLI validates container and resource declarations, uniqueness, missing nodes, and parent relationships. Drawings, images, approved links, and specifications are project fields. Runtime motion uses procedural fixture definitions. Model-linked pivot and animation metadata, package import previews, and server-side promotion remain open.

```sh
node scripts/validate-package.mjs path/to/manifest.json
```

The triangle GLB exists to verify the import path. The flange PDF, SVG, and WebP previews were generated from procedural fixture dimensions or geometry. To regenerate the SVG’s companion PDF and the triangle GLB, run `node scripts/drawings.mjs`. Run `node scripts/render-fixtures.mjs` with Vite running to regenerate the WebP fixtures.

