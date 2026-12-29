# Studio local model preparation

## Review workflow

Run `npm run dev:review` from the review worktree to start both previews together. Open http://127.0.0.1:58321/projects/new on TURBO, choose **Open local Studio**, then **Visualization assets**. Use **Download GLB** to save a portable derivative. Saving a draft keeps the previous published revision visible. After review, **Publish revision** updates http://127.0.0.1:58319/projects on this computer only. Local mode has no hosted connection or account protection. Use non-confidential examples only.

The review pair reuses the original local records in place under the historical browser-tests directory. Automated browser tests now use e2e-isolated. Neither directory belongs in Git. Do not clear the historical directory to reset tests.

1. Choose a trusted model under **Prepare a display model**. Check units, up axis and, for neutral CAD, deflection. Select **Convert locally**. No original file, source path or material reference is sent to storage. The worker loads application code and, for neutral files, the local runtime from the Studio dev server.
2. Check the reopened mesh against the original. Inspect orientation, overall dimensions, openings, component count and curved features. Missing surfaces and instances remain possible. Verify the geometry is safe to disclose. No edit history is retained, but shape itself may be sensitive.
3. Download locally or explicitly approve and select **Stage reviewed GLB**. Staging immediately stores one generic display-model.glb under a generated key via the existing uploader. Saving the draft retains the reference. Publishing is a separate review operation. A successful stage clears preparation. Occupied slots block replacement. Clearing a slot does not delete an existing stored object. Repeated manual uploads can consume storage.
4. Without a working WebGL preview, download remains available but staging from this panel is disabled. The original GLB/glTF field and legacy package importer are unchanged.

## Format boundaries

| Input | Available path |
| --- | --- |
| GLB, self-contained glTF 2.0 | Direct existing model field. No conversion necessary. |
| STL, OBJ | Studio worker uses Three.js loaders. Choose mm, cm, m or inches and Y or Z up. Polygon faces only. No external material, textures, points or line work. |
| STEP/STP, IGES/IGS | Development Studio only. Local OpenCascade reads surfaces in mm. Inspect imported scale. Unsupported files or wire-only geometry may fail. |
| OpenCascade BREP | Development Studio only. Declare original units. The reader ignores its automatic unit option for BREP. |
| CATPart, CATProduct | No direct reader. Resolve dependencies and use a licensed neutral export where available. See [Dassault STEP interface](https://3dswym.3dexperience.3ds.com/wiki/catia-user-community/catia-step-core-interface-1-st1_TA4xh3-qQdihOyZjCPWCkg). Inspect all instances manually. |
| DWG | No direct reader. For compatible solids or watertight meshes use [AutoCAD STLOUT](https://help.autodesk.com/view/ACD/2026/ENU/index.html?guid=GUID-5E9946B5-D769-4881-BC0F-21F54840683D). No assumed STEP support. |
| CATDrawing, DXF, 2D DWG | Export a reviewed drawing PDF locally. Use the Technical PDF field. No direct DXF rendering. |

## Architecture and owner controls

Source audit only. No live policies, project data, credentials, quotas or cloud APIs were inspected.

- Studio main.tsx uses Google OAuth and repository.ts initializes PKCE. Session changes and periodic checks call is_portfolio_editor. Migrations 202611300001 and 202612010001 bind the authenticated user ID to the editor table and limit it to one owner. The RPC checks identity. Provider configuration remains a hosting concern. The local demo gate is development-only.
- Migration 202611300002 defines a private portfolio-visualizations bucket with owner inserts and a UUID extension allowlist. Published references permit reads. CMS/gallery policies extend that scope. Later migrations privatize the legacy bucket and constrain retired keys. Project actions check editor authorization server-side. These checks are unchanged. Production configuration and migration application were not tested.
- Studio upload.ts and shared model validation check GLB chunks, self-contained resources, suffixes and sizes. Stage uses a new UUID and disables upsert. Staging does not publish. The public repository selects published content and signs approved visualization keys for 300 seconds. Local publication reads only published records. No public source extensions were added. No public application code was changed.
- Existing tools/cad-converter/convert.py can build an offline STEP package with compatible FreeCAD Python modules. The doctor command reported unavailable in the current interpreter. Its Studio package reader verifies manifest bindings and SHA-256. The browser path instead passes a single GLB to the usual stage action and does not create a converter manifest.
- The disposable worker exports indexed float32 position geometry in metres, Y up, with neutral material. It strips source labels and rejects degenerate triangles, nonfinite coordinates, missing geometry and invalid bounds. The existing validator checks the binary and GLTFLoader reparses it. Triangle count and bounds must match the pre-export display geometry. This is not native dimensional verification. Nothing guarantees hierarchy, motion, manifold topology or complete assembly conversion.
- Input limits are 20 MiB for STL and neutral CAD and 8 MiB for OBJ. At most 2,000 mesh groups and 400,000 triangles. Worker timeout 90 seconds. Local memory can be exhausted earlier by complex data. Use trusted sources only. Generated GLB cap 32 MiB, advisory target 5 MiB. Current direct uploader and bucket migration cap 41,943,040 bytes (40 MiB). [Supabase pricing](https://supabase.com/pricing) lists 1 GB file storage on Free and [file limits](https://supabase.com/docs/guides/storage/uploads/file-limits) describe the 50 MB global ceiling. Estimated count divides 1,000,000,000 by actual GLB bytes and rounds down. It ignores existing data and overhead. It is not remaining capacity.
- [occt-import-js 0.0.23](https://github.com/kovacsv/occt-import-js) is an unmodified Studio-only devDependency. LGPL-2.1 license texts are in its dist folder, license.occt.txt and license.occt-import-js.txt. The runtime is resolved locally and excluded from both release bundles. Before any redistribution review corresponding sources, notices, build and replacement rights, and dependency licensing. A hosted reader, licensed proprietary SDK or CAD automation bridge needs a separate owner decision. No such deployment or integration was performed.

## Synthetic verification

Edge on Windows, with a locally generated cube and ring. No owner CAD was used. Absolute linear deflection is 0.5 / 0.15 / 0.04 in reader units for Preview / Balanced / Fine.

| Test | Input bytes | GLB bytes | Triangles |
| --- | ---: | ---: | ---: |
| OBJ cube | 176 | 1,040 | 12 |
| ASCII STL inch triangle | 110 | 892 | 1 |
| STEP/STP cube | 15,416 | 1,040 | 12 |
| IGES/IGS cube | 12,393 | 1,040 | 12 |
| BREP cube | 2,590 | 1,040 | 12 |
| STEP ring, Preview | 9,315 | 3,608 | 224 |
| STEP ring, Fine | 9,315 | 9,368 | 704 |

Cubes reopened at 10 × 10 × 10 mm. The nominal 88 mm ring measured 87.5179 mm along one axis with Preview and 87.9901 mm there with Fine. Even this small sample shows why the display mesh must not be used as a manufacturing master.

The optional neutral browser test uses SIRTRUX_SYNTHETIC_CAD pointing to a disposable directory. Regenerate with Gmsh 4.13.1 Python bindings in an isolated test environment. Use model.occ.addBox(0,0,0,10,10,10), synchronize, and write cube.step, cube.iges and cube.brep. In a fresh model cut a radius 20 cylinder from a radius 44 cylinder, both based at the origin along +Z with height 12. Synchronize and write ring.step. No CAD or test runtime belongs in Git.

Tests covered browser conversion, authorization gate and revocation mocks, failed authentication, unauthenticated release configuration, rejected storage writes, existing upload MIME handling, legacy package checksum verification, cancellation, WebGL failure, reset, desktop/mobile preview and opening a generated GLB in the public local viewer. No real Google login, production read/write, private assembly, CAD application, cloud conversion, deployment or push was performed.
