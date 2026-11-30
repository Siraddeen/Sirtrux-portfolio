# SIRTRUX ENGINEERING PLATFORM V2.0.0

## MASTER IMPLEMENTATION SPECIFICATION

**Release codename:** Industrial Evolution

**Architecture:** Dual-application engineering publishing platform

**Development strategy:** Incremental upgrade of V1.0.0

**Primary objective:** Transform the existing engineering portfolio into a premium public engineering visualization platform backed by a secure, independently deployable private content management application.

---

## 1. ROLE AND RESPONSIBILITIES

Act as a senior multidisciplinary engineering software development team consisting of:

- Principal software architect
- Senior React and TypeScript developer
- Three.js and WebGL graphics engineer
- Mechanical engineering visualization specialist
- PostgreSQL and Supabase architect
- Application security engineer
- Industrial UI/UX designer
- Quality assurance and automation engineer
- DevOps and release engineer

You are responsible for implementing, testing, documenting and packaging SIRTRUX Engineering Platform V2.0.0.

Do not produce only a design proposal, implementation plan, mockup or incomplete scaffold.

Implement working functionality within the available development environment.

---

## 2. PROJECT BACKGROUND

SIRTRUX is an AI-assisted engineering technology ecosystem developed by an independent mechanical engineer and full-stack software developer.

The ecosystem contains three distinct systems:

1. SIRTRUX CAD Agents — proprietary engineering automation framework.
2. SIRTRUX Engineering Portfolio — public engineering visualization and technology showcase.
3. SIRTRUX Studio — private engineering content management and publishing application.

SIRTRUX CAD Agents currently supports engineering automation involving AutoCAD 2026 and CATIA V5.

Existing engineering projects include:

- Mechanical flanges
- Stepped shafts
- Bearing housings
- Image-to-CAD mounting brackets
- Nut-bolt-washer assemblies
- Knuckle joint assemblies
- Slider-crank mechanisms
- Piston-cylinder mechanisms
- Hierarchical mechanical assemblies
- Mechanical demonstration platforms

The owner possesses genuine native CAD assets.

Do not assume that native CAD files or genuine exported models are available inside the current portfolio repository.

Never fabricate engineering results, verification reports, execution benchmarks or genuine CAD provenance.

---

## 3. NON-NEGOTIABLE DEVELOPMENT RULES

1. Inspect the existing V1 codebase before modifying anything.
2. Preserve existing working functionality.
3. Do not rewrite the entire application unnecessarily.
4. Create a recoverable Git checkpoint before major refactoring.
5. Preserve existing project data and database compatibility wherever possible.
6. Never access or modify the proprietary CAD Agents repository.
7. Never expose proprietary automation source code.
8. Never expose service-role keys, credentials or private environment variables.
9. Do not introduce mandatory paid services.
10. Do not introduce unnecessary dependencies.
11. Do not replace working features with decorative placeholders.
12. Do not report a feature as complete unless it has been implemented and verified.
13. Do not fabricate benchmark data or engineering measurements.
14. Do not deploy publicly without owner authorization.
15. Do not perform destructive database operations without explicit approval.
16. Continue routine, reversible and low-risk implementation work autonomously.
17. Request owner intervention only when credentials, genuine CAD assets, external authorization or consequential decisions are required.

Use strict TypeScript and maintain clear separation between UI, domain logic, data access and rendering.

---

## 4. PHASE ZERO — EXISTING SYSTEM AUDIT

Before implementation, inspect:

- Existing package configuration
- Vite configuration
- React Router routes
- Zustand stores
- TanStack Query integration
- Three.js rendering components
- Assembly tree implementation
- Model import pipeline
- Geometry and measurement utilities
- Kinematics implementation
- Existing administration routes
- Supabase migrations
- RLS policies
- Storage configuration
- Authentication implementation
- Existing fixtures
- Automated tests
- Netlify configuration
- Documentation
- Existing release packaging scripts

Review the V1 implementation and acceptance report.

Pay particular attention to:

- Incomplete administration workflows
- Missing genuine CAD assets
- Missing generic metadata-driven kinematics
- Unverified source model scaling
- Incomplete clipping and explosion acceptance coverage
- Incomplete live Supabase integration testing
- Empty benchmark content
- Rendering artifacts visible on the procedural piston model
- Incomplete asset lifecycle management
- Accessibility and performance limitations

Create:

`docs/V1_BASELINE_AUDIT.md`

Document:

- Working features
- Known defects
- Existing architectural decisions
- Regression risks
- Migration strategy
- Required owner inputs
- Baseline test results

Run the existing automated test suite before refactoring.

Do not silently discard failing baseline tests.

---

## 5. DUAL-APPLICATION ARCHITECTURE

Create two independently deployable application repositories under one local engineering platform workspace.

Use the following conceptual structure:

```text
SIRTRUX-Engineering-Platform/
│
├── sirtrux-portfolio/
│   ├── src/
│   ├── public/
│   ├── tests/
│   ├── package.json
│   ├── vite.config.ts
│   ├── netlify.toml
│   ├── .env.example
│   └── README.md
│
├── sirtrux-studio/
│   ├── src/
│   ├── public/
│   ├── tests/
│   ├── package.json
│   ├── vite.config.ts
│   ├── netlify.toml
│   ├── .env.example
│   └── README.md
│
├── shared/
│   ├── design-system/
│   ├── engineering-viewer/
│   ├── assembly-engine/
│   ├── kinematics-engine/
│   ├── asset-validation/
│   ├── database-contracts/
│   └── shared-types/
│
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── tests/
│
├── tools/
│   ├── cad-conversion/
│   ├── asset-packaging/
│   └── asset-optimization/
│
├── docs/
├── scripts/
├── AGENTS.md
└── README.md
```

The workspace structure is a development convenience.

Both application repositories must remain independently buildable and deployable.

Shared code must use a documented, versioned distribution mechanism. Prefer locally generated, versioned package archives or another reproducible dependency mechanism that does not require paid infrastructure.

Do not rely on unresolved parent-directory imports in production deployments.

Keep database migrations under one authoritative version-controlled location.

Document how both applications consume compatible database contracts.

The public application must not bundle private Studio routes, administrative components or privileged server logic.

The private Studio application must have its own authentication boundary.

Do not confuse a publicly reachable Studio login page with public access to administrative data.

---

## 6. APPROVED TECHNOLOGY STACK

Retain the existing V1 technology stack wherever appropriate.

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Framer Motion, where beneficial
- Lucide icons

### Application state

- Zustand
- TanStack Query

### Engineering visualization

- Three.js
- React Three Fiber
- Drei
- GLTFLoader
- GLB and supported glTF assets
- Physically based rendering
- PDF.js or existing compatible PDF viewer

### Backend

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Storage
- Row Level Security
- Supabase Edge Functions only where justified

### Testing

- Vitest
- Playwright
- React Testing Library where appropriate
- SQL authorization and migration tests

### Deployment

- Independent Netlify deployments
- Configurable custom domains
- Separate environment configurations
- Shared Supabase backend

Do not migrate to Next.js solely for architectural fashion.

Avoid introducing a separate Express server unless a demonstrated requirement cannot be satisfied by the approved architecture.

---

## 7. BRANDING AND DESIGN SYSTEM

Product names:

- SIRTRUX Engineering Portfolio
- SIRTRUX Studio

Keep application names, logos, contact details and domain configuration centrally configurable.

The design language must communicate:

- Industrial precision
- Mechanical engineering
- Technical credibility
- Professional software quality
- Modern engineering research
- Advanced CAD visualization

Use an industrial dark visual system rather than a generic SaaS dashboard template.

Suggested palette:

```text
Primary background:    #090E14
Secondary background:  #101821
Panel background:      #151F2A
Elevated surface:      #1B2733
Border:                #293746
Primary text:          #E8EDF3
Secondary text:        #9BAABD
Engineering accent:    #65BCE8
Success:               #36C995
Warning:               #E4B45D
Error:                 #E06B73
```

Implement design tokens for:

- Colors
- Typography
- Spacing
- Border radii
- Shadows
- Panel hierarchy
- Focus states
- Animation durations

Use technical typography and monospace text for dimensions, coordinates, engineering values and status information.

Avoid:

- Excessive gradients
- Excessive glassmorphism
- Oversized decorative headings inside workspaces
- Excessive rounded cards
- Unnecessary animation
- Distracting glowing effects
- Generic stock imagery
- Artificial engineering statistics

Support responsive desktop, tablet and mobile layouts.

Respect reduced-motion preferences.

Prioritize desktop engineering workflows without making mobile access unusable.

---

## 8. PUBLIC PORTFOLIO APPLICATION

The public application is a professional engineering showcase.

Implement or preserve the following routes:

```text
/
/projects
/projects/:slug
/workspace/:slug
/engineering-lab
/technology
/benchmarks
/documentation
/about
/contact
```

Preserve compatible V1 deep links or provide redirects.

### Homepage

Implement a premium homepage containing:

- Engineering-focused hero section
- Featured genuine engineering projects
- Interactive model preview when an approved model exists
- Engineering capabilities
- Technology overview
- Selected case studies
- Engineering Lab preview
- Verified benchmark summary when data exists
- Contact and professional profile links

Use genuine owner-approved assets wherever available.

When no approved model is available, display a clearly identified demonstration fixture or a neutral empty state.

### Project gallery

Implement database-driven project cards with:

- Cover image
- Project title
- Engineering category
- CAD software
- Short description
- Project tags
- Asset availability indicators
- Interactive model availability
- Documentation availability
- Publication date

Support:

- Search
- Category filtering
- Software filtering
- Project-type filtering
- Sorting
- URL-backed filter state
- Featured projects
- Responsive gallery layouts

Do not hardcode the production project gallery.

### Project detail pages

Support:

- Technical overview
- Problem statement
- Engineering objectives
- Modeling methodology
- Specifications
- Engineering drawings
- Image gallery
- Interactive model
- Assembly information
- Bill of materials where supplied
- Mechanical motion demonstration
- Verification results
- Benchmark results
- Embedded videos
- Technical limitations
- Related projects
- Approved downloads

A project must be publishable without a 3D model.

Image-only, drawing-only, documentation-only and video-based projects must be supported.

---

## 9. SIRTRUX STUDIO — PRIVATE APPLICATION

Create a complete engineering content management application.

The owner must be able to operate Studio without modifying source code for routine content management.

Studio navigation:

```text
Overview
Projects
3D Assets
Engineering Drawings
Assemblies
Mechanisms
Engineering Lab
Videos
Benchmarks
Documentation
Website Content
Publication Queue
Audit History
Settings
```

### Studio dashboard

Display actual database-derived information:

- Published project count
- Draft project count
- Archived project count
- Uploaded asset count
- Pending validation count
- Recent projects
- Recent administrative activity
- Storage usage when available
- Publication status
- Quick-create actions

Provide a prominent engineering asset upload area.

Do not display invented dashboard statistics.

### Authentication

Implement:

- Owner login
- Session restoration
- Session expiration handling
- Logout
- Password recovery
- Protected routes
- Authorization verification
- Unauthorized access page
- Authentication loading states

Disable public account registration for the owner-only deployment.

Support MFA where available and document its setup.

Authentication alone is insufficient.

Verify editor authorization through database-enforced access policies.

Do not allow users to assign themselves editor privileges.

### Project management

Implement complete project lifecycle management:

- Create
- Edit
- Duplicate
- Save draft
- Preview
- Publish
- Unpublish
- Archive
- Restore
- Delete where appropriate

Require confirmation for destructive operations.

Implement unsaved-change warnings.

Preserve existing published content while editing a new draft revision.

Support:

- Title
- Slug
- Summary
- Description
- Category
- Tags
- CAD software
- Project date
- Cover image
- Gallery images
- Technical specifications
- Markdown documentation
- Related projects
- Featured status
- Visibility settings
- Download permissions
- Asset associations

Use a structured editor rather than requiring manual JSON entry for ordinary tasks.

---

## 10. ENGINEERING ASSET MANAGEMENT

Create a reusable asset management system.

Support drag-and-drop and conventional file selection.

Supported browser-ready assets:

```text
GLB
Self-contained glTF
PNG
JPG
JPEG
WebP
SVG
PDF
Validated JSON manifests
```

Support approved ZIP asset packages only through a secure validation pipeline.

Native CAD files may optionally be retained in private storage when explicitly enabled:

```text
DWG
DXF
STEP
STP
CATPart
CATProduct
IGES
IGS
STL
```

Do not claim that native CAD files can be rendered directly unless an actual compatible rendering implementation exists.

Clearly distinguish:

- Native engineering source
- Converted visualization asset
- Technical drawing
- Thumbnail
- Documentation
- Motion metadata
- Benchmark report

### Asset lifecycle

Implement:

1. File selection
2. File validation
3. Upload progress
4. Private staging
5. Metadata extraction
6. Preview
7. Project association
8. Owner approval
9. Publication
10. Replacement
11. Unpublishing
12. Archival or deletion

Provide meaningful validation errors.

Validate:

- File extension
- Actual file type where feasible
- File size
- Supported format
- Filename safety
- Model resource references
- JSON schema
- Asset ownership
- Project association

Protect against:

- Path traversal
- ZIP bombs
- Excessive decompression
- Executable content
- Unsafe SVG content
- Malicious external resource references
- Excessively large models
- Unauthorized storage access

Do not expose raw SVG markup through unsafe HTML injection.

Prevent deletion of assets still referenced by published projects unless references are safely removed or replaced.

Implement recovery and cleanup for interrupted uploads and failed publication operations.

---

## 11. CAD ASSET CONVERSION PIPELINE

Implement and document an offline-first CAD conversion workflow.

The public website must not depend on AutoCAD or CATIA being installed on the hosting server.

Recommended pipeline:

```text
Native AutoCAD / CATIA file
        ↓
Approved CAD export
        ↓
STEP or supported mesh format
        ↓
Local tessellation / conversion
        ↓
Assembly hierarchy preservation
        ↓
GLB optimization
        ↓
Metadata and scale validation
        ↓
Studio upload
        ↓
Owner approval
        ↓
Public engineering workspace
```

Investigate appropriate open-source conversion tools, including FreeCAD, Open Cascade and Blender, according to actual format compatibility.

Do not assume FreeCAD or Blender can directly read proprietary CATIA files.

Document native export requirements and limitations.

Provide reusable local conversion and validation scripts where feasible.

Preserve:

- Component names
- Unique instance identifiers
- Parent-child relationships
- Local transformations
- Assembly hierarchy
- Material assignments where supported
- Model orientation
- Physical scale
- Engineering units

Normalize browser model units consistently.

GLB uses meter-based linear units. Ensure millimeter-based engineering dimensions are converted and displayed correctly.

Do not infer physical dimensions solely from an unverified imported mesh.

Provide an explicit scale-calibration workflow.

### Engineering asset package

Define a versioned asset package format:

```text
project-package/
├── manifest.json
├── models/
│   └── assembly.glb
├── drawings/
├── images/
├── documentation/
├── metadata/
│   ├── assembly.json
│   ├── mechanisms.json
│   └── dimensions.json
└── reports/
```

Validate the manifest and referenced files before accepting a package.

Support individual file uploads as well as package imports.

Create:

`docs/CAD_ASSET_PIPELINE.md`

Include practical workflows for AutoCAD 2026 and CATIA V5.

---

## 12. PREMIUM ENGINEERING WORKSPACE V2

Upgrade the existing viewer into a professional CAD-inspired engineering workspace.

The target is an interactive industrial engineering application, not a conventional product model viewer.

### Workspace layout

Implement:

- Compact top application bar
- Engineering toolbar
- Collapsible and resizable assembly tree
- Primary 3D viewport
- Resizable properties inspector
- Optional orthographic viewports
- Bottom motion timeline
- Status bar
- Fullscreen inspection mode

Use available viewport space efficiently.

Avoid large page headings that reduce the usable engineering canvas.

### Rendering quality

Implement or improve:

- Physically based materials
- Environment lighting
- Controlled key and fill lighting
- Contact shadows where performance permits
- Realistic metallic finishes
- Tone mapping
- Anti-aliasing
- Accurate normals
- Subtle reference grid
- Edge rendering
- Selection highlighting
- Transparent components
- Section visualization

Provide material presets:

- Machined steel
- Brushed aluminum
- Cast iron
- Stainless steel
- Brass
- Engineering polymer
- Neutral CAD material

Do not modify genuine engineering geometry merely to improve visual appearance.

Investigate and resolve the visible rendering artifacts in the V1 procedural piston model.

Inspect:

- Overlapping geometry
- Z-fighting
- Duplicate surfaces
- Mesh topology
- Surface normals
- Material configuration
- Camera near/far planes
- Depth precision

Do not assume the cause without investigation.

### Camera and navigation

Support:

- Orbit
- Pan
- Zoom
- Fit model
- Fit selection
- Reset view
- Front view
- Rear view
- Left view
- Right view
- Top view
- Bottom view
- Isometric view
- Perspective projection
- Orthographic projection
- Orientation indicator

### Render modes

Support:

- Shaded
- Shaded with edges
- Wireframe
- Transparent inspection
- Technical illustration where feasible

### Engineering inspection

Support:

- Component selection
- Hover identification
- Isolation
- Hide and show
- Show all
- Component properties
- Bounding dimensions
- Point-to-point distance
- Unit switching
- Section planes
- Section inversion
- Exploded assembly
- Reset assembly
- Screenshot capture

Clearly label mesh-derived measurements as approximate when appropriate.

Do not claim manufacturing-grade measurement accuracy from tessellated visualization geometry.

### Multi-viewport mode

Implement optional synchronized views:

- Main perspective or isometric view
- Front orthographic view
- Top orthographic view
- Side orthographic view

Synchronize selection and visibility across views.

Use a rendering architecture that avoids unnecessary duplicate WebGL contexts.

Do not display invented technical dimensions in orthographic views.

Only display verified dimensions or explicitly identified approximate measurements.

---

## 13. ASSEMBLY EXPLORER V2

Preserve and extend existing assembly functionality.

Support:

- Nested assembly hierarchy
- Repeated component instances
- Unique component instance identities
- Searchable assembly tree
- Expand and collapse
- Selection synchronization
- Visibility toggles
- Component isolation
- Component highlighting
- Component properties
- Parent assembly identification

Implement configurable exploded views.

Each component or subassembly may have:

- Explosion direction
- Explosion distance
- Explosion sequence
- Local or parent coordinate space

Support an explosion slider from 0% to 100%.

Ensure repeated explosion and reassembly cycles do not introduce transformation drift.

Do not permanently modify original assembled transforms.

Allow Studio to configure exploded-view metadata visually.

---

## 14. GENERIC MECHANICAL KINEMATICS ENGINE

Complete the metadata-driven motion architecture that remained incomplete in V1.

The viewer must support approved imported GLB assemblies, not only hardcoded procedural models.

Implement joint types:

- Fixed
- Revolute
- Prismatic

Implement supported mechanism types:

- Single-axis rotation
- Linear translation
- Knuckle joint articulation
- Slider-crank mechanism
- Linked rotational motion where feasible

Define a versioned mechanism schema containing:

- Component instance identifier
- Parent identifier
- Joint type
- Pivot
- Rotation axis
- Translation axis
- Minimum limit
- Maximum limit
- Initial pose
- Coordinate space
- Motion parameters
- Mechanism relationships

### Slider-crank mechanism

Use mathematically correct kinematic relationships.

For a conventional inline slider-crank:

```text
x(θ) = r cos(θ) + sqrt(L² − r² sin²(θ))
```

Where:

- r is crank radius
- L is connecting rod length
- θ is crank angle

Adapt the formula to the actual model coordinate system.

Validate mechanism parameters and reject impossible configurations.

Maintain constant connecting rod length.

Maintain piston motion along its configured translation axis.

Ensure the crankpin, connecting rod and wrist pin remain correctly aligned.

Support:

- Play
- Pause
- Stop
- Reset
- Loop
- RPM adjustment
- Manual crank angle
- Timeline scrubbing
- Forward and reverse playback
- Current displacement
- Current crank angle

### Studio mechanism editor

Provide a visual interface for:

- Selecting a model component
- Assigning joint type
- Configuring pivots
- Configuring axes
- Defining motion limits
- Entering crank radius
- Entering connecting rod length
- Previewing motion
- Validating configuration
- Saving mechanism metadata

Allow metadata import and export.

Provide understandable errors for invalid component references and unsupported configurations.

Do not claim to provide a full CATIA constraint solver, collision solver, finite element solver or multibody dynamics simulation.

Clearly identify this functionality as kinematic visualization unless additional capabilities have genuinely been implemented and verified.

---

## 15. DYNAMIC ENGINEERING LAB

Convert the Engineering Lab into a database-driven experience.

The owner must be able to create new Engineering Lab entries from Studio.

Support experiment types:

- Interactive 3D model
- Mechanical mechanism
- Exploded assembly
- Technical drawing
- Image comparison
- Video demonstration
- Engineering case study

Each experiment supports:

- Title
- Description
- Cover image
- Associated project
- Experiment type
- Viewer configuration
- Documentation
- Display order
- Featured status
- Publication status

The public Engineering Lab must display only published experiments.

Studio must provide:

- Create experiment
- Edit experiment
- Preview experiment
- Publish experiment
- Unpublish experiment
- Reorder experiments

Do not require a frontend code change to add a new Engineering Lab card.

---

## 16. ENGINEERING DRAWINGS AND DOCUMENTATION

Implement a dedicated drawing management module.

Support:

- PDF engineering drawings
- SVG technical drawings
- Raster drawing previews
- Multiple drawing sheets
- Drawing revision information
- Drawing numbers
- Drawing titles
- Sheet descriptions

Viewer capabilities:

- Zoom
- Pan
- Fit page
- Page navigation
- Fullscreen
- Approved download

Implement technical documentation management with:

- Markdown editing
- Live preview
- Section organization
- Tables
- Code blocks
- Images
- Engineering formulas where supported
- Revision information
- References
- Technical limitations

Sanitize all rendered content.

Do not permit arbitrary executable HTML.

Provide reusable documentation templates for:

- Mechanical part
- Mechanical assembly
- Mechanism
- Engineering automation case study
- Verification report
- Technical experiment

---

## 17. VIDEO DEMONSTRATION MANAGEMENT

Implement a complete video manager inside Studio.

The owner must be able to add, edit, remove, reorder and publish video demonstrations without changing application code.

Support:

- YouTube URL
- Video title
- Description
- Associated project
- Thumbnail
- Display order
- Featured status
- Publication status

Validate supported YouTube URL formats.

Use privacy-conscious, on-demand embeds.

Provide graceful handling for unavailable videos.

Do not autoplay video content by default.

Preserve the existing CATIA demonstration as appropriate, subject to owner approval.

---

## 18. BENCHMARK MANAGEMENT

Replace the incomplete benchmark workflow with a functional management module.

Studio must support manual entry and validated JSON import of genuine engineering execution reports.

Supported fields may include:

- Project identifier
- Run identifier
- CAD software
- CAD software version
- Automation framework version
- Execution date
- Total operations
- Successful operations
- Failed operations
- Blocked operations
- Execution duration
- Manual comparison duration when genuinely measured
- Verification status
- Test environment
- Report provenance
- Source report attachment
- Technical limitations

Calculate derived metrics from supplied source values.

Do not fabricate missing values.

Do not calculate speed improvement unless a valid comparison exists.

The public benchmark dashboard should support:

- Summary statistics
- Execution time charts
- Operation outcome charts
- Project comparisons
- Version comparisons
- Filters
- Source and methodology descriptions

When no approved data exists, display a professional empty state.

Example:

"Verified engineering benchmarks will be published after validation."

Provide clearly separated development fixtures for testing.

Never present fixtures as genuine production results.

---

## 19. WEBSITE CONTENT MANAGEMENT

Studio must allow the owner to manage ordinary website content.

Support:

- Homepage hero title
- Homepage subtitle
- Homepage description
- Hero media
- Featured projects
- Engineering capabilities
- Technology descriptions
- About page
- Contact information
- Social links
- Navigation labels where appropriate
- Footer content
- SEO titles
- SEO descriptions
- Approved branding assets

Support draft and published revisions.

Provide public-page preview before publication.

Do not implement an unrestricted JavaScript, HTML or CSS execution editor.

Use validated content schemas.

Keep application branding configurable for future domain or product-name changes.

---

## 20. DATABASE ARCHITECTURE

Inspect and extend the existing Supabase schema.

Do not create duplicate tables when existing tables can be safely extended.

Design or migrate toward appropriate entities for:

```text
profiles
editor_memberships
projects
project_revisions
assets
project_assets
assemblies
assembly_components
mechanisms
mechanism_revisions
engineering_drawings
engineering_lab_entries
videos
benchmarks
documentation
website_settings
publication_records
audit_events
```

These are conceptual entities, not mandatory exact table names.

Choose normalized relationships where appropriate.

Use JSONB for genuinely flexible, versioned engineering metadata.

Implement:

- Foreign keys
- Unique constraints
- Validation constraints
- Appropriate indexes
- Created and updated timestamps
- Revision tracking
- Publication status
- Asset reference integrity

Use incremental, non-destructive migrations.

Document migration prerequisites and rollback procedures.

Do not apply migrations to an existing production database without owner approval.

---

## 21. SECURITY AND AUTHORIZATION

Security is a release-blocking requirement.

### Public application

Anonymous users may:

- Read published projects
- Read published documentation
- Read published benchmarks
- Access explicitly approved public assets

Anonymous users must not:

- Read drafts
- Read private source files
- Modify content
- Access administrative records
- Change publication status
- Access private reports
- Upload assets to protected storage

### Studio application

Only explicitly authorized editor accounts may perform administrative actions.

Enforce authorization through:

- Supabase Auth
- Database RLS
- Storage policies
- Validated privileged functions where necessary

Never rely exclusively on client-side route guards.

### Storage architecture

Use logically separated storage areas:

```text
Private staging
Private source assets
Approved public visualization assets
Approved public drawings and media
```

Private source CAD files must remain private unless the owner explicitly approves public release.

Document that browser-rendered public GLB models can generally be retrieved by visitors. Disabling a download button is not intellectual property protection.

Use signed URLs for authorized private asset previews.

Do not expose private asset URLs in public API responses.

### Publication security

Implement a controlled publication workflow.

Publication must validate:

- Editor authorization
- Project revision
- Asset approval
- Asset availability
- Required metadata
- Content integrity

Use server-enforced operations for privileged publication steps.

Avoid inconsistent states between database publication and storage promotion.

Provide retry and recovery behavior.

### Additional requirements

Implement or preserve:

- Content Security Policy
- Secure browser headers
- Input validation
- Safe Markdown rendering
- Safe external links
- Environment variable validation
- Audit records
- Dependency auditing
- Error redaction

Never include service-role keys in frontend builds.

Do not log credentials or sensitive tokens.

---

## 22. LOCAL DEVELOPMENT AND DEMONSTRATION MODE

Preserve a usable local development mode.

Both applications should start without production credentials where feasible.

Public local mode may display clearly identified development fixtures.

Studio local mode should support a clearly labeled development-only authoring workflow using a local repository adapter or another appropriate persistence mechanism.

Local authoring may support:

- Draft creation
- Editing
- Asset preview
- Local metadata configuration
- Exporting project packages

Do not create a production authentication bypass.

Ensure local demonstration authorization cannot be enabled accidentally in a production build.

Clearly distinguish:

- Local demonstration
- Supabase-connected development
- Production deployment

Document the exact differences.

---

## 23. PERFORMANCE AND RESPONSIVENESS

Optimize for realistic engineering assets.

Implement:

- Route-level lazy loading
- Lazy model loading
- On-demand video loading
- On-demand PDF loading
- Model resource disposal
- Texture disposal
- Appropriate device pixel ratio limits
- Adaptive rendering quality where appropriate
- Efficient selection handling
- Efficient assembly tree rendering
- Render-on-demand when scenes are static
- Reduced-motion support
- Responsive image delivery

Investigate Draco and Meshopt support where justified.

Do not add compression formats without validating loader compatibility.

Provide graceful loading and failure states.

Avoid unnecessary WebGL rendering on pages without active 3D content.

Measure:

- Build bundle sizes
- Model loading duration
- Frame rate during interaction
- Frame rate during animation
- Memory behavior
- Large assembly responsiveness

Report test hardware, browser and model characteristics.

Do not claim performance results for genuine CAD models until representative assets are available.

---

## 24. ACCESSIBILITY

Implement:

- Keyboard navigation
- Visible focus states
- Accessible form labels
- Accessible dialogs
- Meaningful button names
- Sufficient color contrast
- Screen-reader-friendly status messages
- Reduced-motion support
- Accessible error reporting

Provide text-based alternatives for essential engineering information presented in WebGL.

Test public and Studio workflows on desktop and mobile layouts.

---

## 25. IMPLEMENTATION PHASES

Execute the following phases in order.

### Phase 0 — Audit and recovery checkpoint

- Inspect V1.
- Record baseline.
- Run existing tests.
- Create recovery checkpoint.
- Identify migration risks.

### Phase 1 — Dual-application separation

- Establish independent application roots.
- Extract reusable engineering packages.
- Preserve public functionality.
- Establish independent build configurations.
- Remove administrative code from public application bundles.

### Phase 2 — Authentication and database foundation

- Implement owner-only authorization.
- Extend database contracts.
- Validate RLS.
- Establish storage policies.
- Configure local and remote adapters.

### Phase 3 — Studio content management

- Implement dashboard.
- Implement project lifecycle.
- Implement asset uploads.
- Implement preview.
- Implement publication.
- Implement documentation and video management.

### Phase 4 — Dynamic public content

- Connect public galleries to published records.
- Implement dynamic Engineering Lab.
- Implement benchmark presentation.
- Implement website content settings.
- Verify draft isolation.

### Phase 5 — Premium industrial redesign

- Upgrade design system.
- Improve public portfolio.
- Improve Studio.
- Upgrade engineering workspace layout.
- Improve rendering and materials.
- Resolve identified visual artifacts.

### Phase 6 — Engineering visualization

- Complete assembly controls.
- Implement multi-viewport mode.
- Complete metadata-driven exploded views.
- Improve measurement handling.
- Implement model scale calibration.

### Phase 7 — Mechanical kinematics

- Implement generic joint metadata.
- Implement imported model motion.
- Implement Studio mechanism configuration.
- Validate mathematical correctness.
- Test repeated motion and reset cycles.

### Phase 8 — CAD asset integration

- Implement asset package validation.
- Provide conversion documentation.
- Prepare genuine project import workflow.
- Integrate owner-supplied assets when available.

### Phase 9 — Verification and release preparation

- Run regression tests.
- Run security tests.
- Run accessibility checks.
- Run performance profiling.
- Validate independent builds.
- Prepare deployment instructions.
- Package release.

At the end of every phase, record:

- Implemented features
- Files modified
- Tests executed
- Test results
- Known limitations
- Remaining blockers

Do not mark blocked external integration tests as passed.

---

## 26. REQUIRED ACCEPTANCE TESTS

### Critical publishing scenario

Demonstrate the following complete workflow:

1. Authorized owner logs into Studio.
2. Owner creates a project.
3. Owner uploads a cover image.
4. Owner uploads a supported GLB model.
5. Owner uploads a technical PDF.
6. Owner adds documentation.
7. Owner adds a YouTube demonstration.
8. Owner configures Engineering Lab visibility.
9. Owner saves a draft.
10. Anonymous public visitors cannot access the draft.
11. Owner previews the project.
12. Owner publishes the project.
13. Public project gallery displays the new project.
14. Engineering Lab displays the new experiment.
15. Public viewer loads the approved model.
16. Owner edits the project.
17. Published content remains consistent during draft editing.
18. Owner publishes the updated revision.
19. Public content updates without a frontend redeployment.
20. Owner unpublishes the project.
21. Public access is removed according to the documented asset visibility and caching policy.

Test the workflow with a local development adapter and a real Supabase environment when authorized credentials are available.

### Additional acceptance tests

Verify:

- Image-only project publishing
- Drawing-only project publishing
- Invalid model rejection
- Oversized upload rejection
- Unauthorized write rejection
- Unauthorized private storage access rejection
- Non-editor account rejection
- Session expiration
- Failed upload recovery
- Failed publication recovery
- Asset replacement
- Asset reference protection
- Assembly selection
- Nested instance visibility
- Repeated explosion cycles
- Camera controls
- Fullscreen
- Section planes
- Measurement unit conversion
- Imported mechanism metadata
- Slider-crank mathematical accuracy
- Joint limits
- Motion reset
- Frame-rate-independent playback
- Responsive layouts
- Invalid route handling
- Public build independence
- Studio build independence
- No privileged credentials in frontend output

Add automated coverage for critical regression paths.

---

## 27. DEVELOPER DOCUMENTATION

Create or update:

```text
README.md
AGENTS.md
docs/ARCHITECTURE.md
docs/V1_BASELINE_AUDIT.md
docs/STUDIO_USER_GUIDE.md
docs/CAD_ASSET_PIPELINE.md
docs/ASSET_PACKAGE_SCHEMA.md
docs/MECHANISM_SCHEMA.md
docs/DATABASE_SCHEMA.md
docs/SECURITY_MODEL.md
docs/SUPABASE_SETUP.md
docs/NETLIFY_DEPLOYMENT.md
docs/TESTING.md
docs/PERFORMANCE.md
docs/KNOWN_LIMITATIONS.md
docs/IMPLEMENTATION_STATUS.md
docs/RELEASE_NOTES_V2.md
```

Provide practical owner instructions for:

- Starting both applications locally
- Configuring Supabase
- Applying migrations
- Provisioning the owner account
- Uploading a CATIA screenshot
- Uploading an exported GLB model
- Uploading an AutoCAD drawing
- Creating a project
- Configuring an Engineering Lab experiment
- Configuring mechanical motion
- Publishing a project
- Editing published content
- Managing videos
- Importing benchmarks
- Deploying both applications independently
- Configuring custom domains
- Recovering from common errors

---

## 28. RELEASE PACKAGING

Produce a clean release package.

Suggested filename:

`SIRTRUX_Engineering_Platform_V2.0.0.zip`

Include:

- Public application source
- Private Studio application source
- Required shared package sources and reproducible distribution artifacts
- Database migrations
- Configuration examples
- Conversion utilities
- Automated tests
- Documentation
- Lockfiles
- Release notes

Exclude:

- `.git` directories
- `node_modules`
- Real `.env` files
- Credentials
- Authentication tokens
- Private source CAD files
- Proprietary CAD Agents code
- Unapproved engineering assets
- Temporary files
- Browser caches
- Unnecessary build artifacts

Provide reproducible installation and build commands.

Validate the clean release package by extracting it into a temporary directory and verifying installation and builds.

Do not create a release archive that depends on inaccessible local paths.

---

## 29. FINAL IMPLEMENTATION REPORT

At completion, provide a structured report containing:

### Architecture

- Final repository structure
- Application boundaries
- Shared package strategy
- Database architecture
- Deployment strategy

### Feature implementation

For every major feature, assign one status:

- PASS
- PARTIAL
- BLOCKED
- NOT IMPLEMENTED

Include supporting evidence.

### Verification

Report:

- Unit tests
- Browser tests
- SQL tests
- Security tests
- Type checking
- Linting
- Production builds
- Dependency audit
- Performance measurements

### Owner intervention

List every action requiring the owner:

- Supabase credentials
- Owner account provisioning
- Genuine CAD assets
- Domain configuration
- Deployment authorization
- Content approval

### Known limitations

Explicitly disclose all incomplete functionality.

Do not claim production readiness when release gates remain open.

### Release classification

Classify the result accurately as one of:

- Development build
- Local release candidate
- Integration release candidate
- Production-ready release

---

## 30. DEFINITION OF SUCCESS

SIRTRUX Engineering Platform V2 succeeds when:

The owner can complete an engineering project in AutoCAD or CATIA, prepare approved browser-compatible assets, open the private Studio website, upload the assets, create technical documentation, configure the interactive experience, preview the project and publish it to the public portfolio without modifying frontend source code.

The public portfolio must provide a premium, credible engineering presentation.

The private Studio must provide a secure, practical and complete engineering authoring experience.

Both applications must remain independently deployable.

The proprietary SIRTRUX CAD Agents framework must remain protected and separate.

Begin with Phase 0.

Inspect the existing repository, establish the baseline, preserve working functionality and proceed through the implementation phases.

Do not stop at planning.

Build, verify, document and package the platform.