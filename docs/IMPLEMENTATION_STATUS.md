# Implementation and acceptance report

**Target:** SIRTRUX Engineering Portfolio V1.0.0  
**Delivery:** Release candidate, local mode. The production release gate remains open.

| Phase | Status | Delivered and verified | Open items |
| --- | --- | --- | --- |
| 0 · Architecture | PASS | Isolated portfolio repository, persistent instructions, master specification, architecture and asset schema. Node 24 and npm 11 checked. | |
| 1 · Foundation | PASS | Vite, React, TypeScript, Tailwind, lazy routes, responsive theme and navigation, URL-backed project gallery. Browser checks cover desktop and mobile navigation, filtering, deep links and invalid routes. | Remote-mode content still needs an owner-approved collection. |
| 2 · Viewer | PASS | Three.js and React Three Fiber, GLB and self-contained glTF, local import, camera views and projection, render modes, geometry disposal, fixtures. Browser coverage includes a valid GLB and malformed import. | Draco, Meshopt, external glTF resources, and native CAD browser loading are outside this implementation. Large-model profiling is pending. |
| 3 · Assemblies | PARTIAL | Tree selection, nested instance identities, visibility, isolation, explosion, point distance, bounds, unit switching, clipping and inversion. Procedural fastener and hierarchy available. | Browser coverage includes point picking and unit conversion. Coverage for orbit/pan, fullscreen, clipping geometry and repeated explosion cycles remains incomplete. Source CAD scale calibration remains open. |
| 4 · Kinematics | PARTIAL | Slider-crank and knuckle articulation, playback, RPM, timeline, nested mechanisms. Mathematical tests verify slider stroke, rod length, frame-rate independence and joint limits. | Approved GLB joint metadata is not applied by the viewer. Prismatic and fixed limits are validated, with no generic metadata-driven pose evaluator. Genuine source poses remain unavailable. |
| 5 · Content | PARTIAL | Specs, Markdown, related projects, SVG and PDF controls, on-demand YouTube embed, image comparison component, provenance-aware benchmark display. | The procedural fastener demonstrates both comparison modes. Owner project case studies, approved comparison pairs, run reports and genuine benchmarks are pending. The video embed was tested with a stubbed provider response. |
| 6 · Supabase and admin | PARTIAL | Database migration, public/editor RLS, authorization RPC, Auth UI, record creation/editing, draft and publication, preview, model validation, private staging. A PostgreSQL 16 smoke test applied the migration and checked anonymous, non-editor and editor permissions. | Full Supabase Auth and Storage API smoke tests need a configured environment. Dashboard analytics, archive actions, full asset lifecycle, manifest import and editable public settings remain open. Approved file promotion is an owner storage action. |
| 7 · Release | PARTIAL | Production build, lint, types, local automated checks, dependency audit, Netlify config and release tooling. | Hosted smoke tests, complete acceptance coverage, performance profiling with representative CAD assets and accessibility audit remain open. |
| 8 · Genuine CAD | BLOCKED | Procedural models, thumbnails and drawings supplied as development fixtures. | Owner assets required. Verify scale, part mapping, source poses and approval before replacing fixtures. |

## Architecture and security

React Router divides public, viewer, document and editor bundles. TanStack Query reads local fixture or published Supabase data. Zustand holds viewer controls. Three.js draws only as needed, including during playback and camera movement. Slider-crank motion derives piston position from the crank radius and rod length. Knuckle rotation is clamped to the configured angular limits.

Local inspection uses browser memory and rejects unsupported formats, oversized files and external model references. Supabase uses a publishable key. Editor membership is assigned in the database, with RLS applied to records and staging objects. Public approved objects require owner review before upload. Markdown is rendered with HTML disabled. SVGs are loaded as images. The Netlify configuration supplies CSP and browser hardening headers.

## Test and performance notes

Ten unit tests and ten browser tests passed with zero skipped. Lint and strict type checking passed. The dependency audit reported zero known vulnerabilities. The browser suite uses Chrome with SwiftShader. The SQL smoke test uses PostgreSQL 16 with minimal Supabase role and schema stand-ins. No production database or hosting environment was used. The WebGL scenes use development models, including the repeated-part hierarchy. They provide no large-CAD performance benchmark.

Vite lazy-loads the 3D and PDF routes. The workspace chunk is about 567 kB raw and 155 kB gzip. Its loader and Three.js support code is about 422 kB raw and 115 kB gzip. The PDF.js worker is about 1.27 MB raw and is requested when the PDF viewer opens. Vite reports a workspace chunk-size warning. Thumbnail renders range from 28 to 42 kB.

## Owner handoff

Use [CAD_ASSETS.md](CAD_ASSETS.md) to supply approved exports and review provenance. Use [DEPLOYMENT.md](DEPLOYMENT.md) to configure a dedicated Supabase environment, provision an editor, and run storage, authentication and publication smoke tests. Verify the intended domain and deployment configuration after authorization. Continue with live RLS and storage checks, representative CAD profiling, metadata-driven motion, and open browser acceptance cases before the stable release.


