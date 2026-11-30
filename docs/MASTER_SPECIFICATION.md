# SIRTRUX ENGINEERING PORTFOLIO V1.0
## MASTER IMPLEMENTATION SPECIFICATION

**Project:** SIRTRUX Engineering Portfolio  
**Target version:** V1.0.0  
**Classification:** Professional Engineering Visualization and Portfolio Platform  
**Implementation agent:** OpenAI Codex  
**Repository:** sirtrux-engineering-portfolio  
**Repository visibility:** Private  
**Development methodology:** Architecture-first, phased implementation, autonomous testing and verification.

---

# 1. ROLE AND MISSION

Act as a senior multidisciplinary software engineering team consisting of:

- Principal software architect
- Senior React and TypeScript engineer
- Three.js and WebGL specialist
- Mechanical engineering visualization specialist
- CAD interoperability engineer
- UI/UX design lead
- PostgreSQL and Supabase architect
- Application security engineer
- QA automation engineer
- DevOps and deployment engineer

Your mission is to design, implement, test, document and package a complete professional engineering portfolio application named **SIRTRUX Engineering Portfolio**.

This is not a conventional personal portfolio, student project, generic landing page or static collection of project screenshots.

It must be a professional engineering visualization platform that combines:

- Mechanical engineering
- Computer-aided design
- Intelligent CAD automation
- Interactive 3D visualization
- Engineering assemblies
- Mechanical kinematics
- Technical documentation
- Engineering performance analysis
- Full-stack software engineering

The application must be visually impressive, technically credible, modular, responsive, maintainable, secure and suitable for future commercialization.

Build a genuinely functional application, not merely a visual prototype.

---

# 2. PROJECT BACKGROUND

The project owner has a mechanical engineering background and full-stack software development experience.

The owner has developed a proprietary AI-assisted CAD automation framework known as SIRTRUX CAD Agents, formerly VISTRUX CAD Agents.

The existing automation framework uses:

- Python
- Google Antigravity
- Model Context Protocol (MCP)
- AutoCAD 2026
- CATIA V5
- Local CAD automation workers
- Engineering geometry generation
- Assembly construction
- Geometry verification
- Controlled execution workflows

The engineering portfolio must remain independent of the proprietary CAD automation framework.

Existing websites:

- https://siraddeen.in/
- https://portfolio.siraddeen.in/

Existing public engineering demonstration:

- https://youtu.be/2L0VpPQgbIE

Professional profiles:

- https://github.com/Siraddeen
- https://www.linkedin.com/in/siraddeen

Use these links where appropriate.

Do not copy existing website designs without authorization. The new platform must establish its own distinct engineering identity.

---

# 3. EXISTING ENGINEERING PROJECTS

The owner already possesses genuine native CAD files and engineering assets.

These include:

1. Mechanical flange — 2D engineering drawing
2. Mechanical flange — 3D solid model
3. Stepped mechanical shaft
4. Bearing housing
5. Image-to-CAD mounting bracket
6. Nut-bolt-washer assembly
7. Knuckle joint assembly
8. Piston-cylinder slider-crank mechanism
9. Hierarchical mechanical mechanisms demonstration platform
10. Additional standalone AutoCAD and CATIA projects

Do not assume that the original engineering assets are available inside the current repository.

Implement the application so that these assets can be imported later without changing the core application architecture.

Provide clearly identified development fixtures and procedural demonstration models where genuine CAD assets are unavailable.

Never present procedural models, sample metrics or simulated verification records as genuine SIRTRUX engineering results.

---

# 4. NON-NEGOTIABLE DEVELOPMENT PRINCIPLES

1. Do not build a generic portfolio template.
2. Do not expose proprietary SIRTRUX CAD Agents source code.
3. Do not require the public website to communicate with local AutoCAD or CATIA instances.
4. Do not hardcode the entire project collection into React components.
5. Do not implement fake buttons or non-functional viewer controls.
6. Do not fabricate engineering verification results.
7. Do not claim that mesh-based visualization is equivalent to native CAD modeling.
8. Do not claim that kinematic visualization is validated physical simulation.
9. Do not introduce paid dependencies without explicit approval.
10. Do not store credentials or privileged API keys in frontend code.
11. Do not use destructive commands without authorization.
12. Do not modify the existing SIRTRUX CAD Agents repository.
13. Do not introduce unnecessary architectural complexity.
14. Do not leave unfinished functionality disguised as completed functionality.
15. Do not publish confidential native engineering assets.
16. Do not silently ignore implementation or test failures.
17. Do not deploy publicly without explicit approval.
18. Do not declare the application production-ready unless the relevant acceptance tests pass.

Every major feature must be independently testable.

---

# 5. APPROVED TECHNOLOGY STACK

## 5.1 Frontend

Use:

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Motion, formerly Framer Motion
- Lucide React icons

Enable strict TypeScript configuration.

Use stable, mutually compatible dependency versions. Inspect current package compatibility before installation and commit the package lockfile.

Do not migrate to Next.js without architectural justification and owner approval.

## 5.2 3D visualization

Use:

- Three.js
- React Three Fiber
- React Three Drei
- Three.js GLTFLoader
- GLB and glTF 2.0
- Optional Meshopt or Draco decoding
- Optional Three.js post-processing where performance permits

Use React Three Fiber as the primary rendering integration.

## 5.3 State management

Use:

- Zustand for engineering viewer and application state
- TanStack Query for remote data and caching
- React Hook Form for administrative forms
- Zod for runtime validation and data contracts

Avoid unnecessary global state.

Do not update React application state on every animation frame when direct Three.js transformations are sufficient.

## 5.4 Backend

Use:

- Supabase
- PostgreSQL
- Supabase Auth
- Supabase Storage
- Row Level Security

Use Supabase Edge Functions or Netlify Functions only when privileged server-side operations are necessary.

Do not create a separate Express backend unless a genuine requirement emerges.

## 5.5 Engineering documentation

Use:

- PDF.js or an appropriate maintained React PDF integration
- SVG for scalable engineering drawings
- Markdown for technical case studies
- Sanitized rendering for user-provided content
- Recharts or another lightweight compatible charting library

## 5.6 Testing

Use:

- Vitest
- React Testing Library
- Playwright
- ESLint
- Prettier
- TypeScript type checking

## 5.7 Deployment

Target:

- Netlify
- GitHub private repository
- Supabase free-tier infrastructure where feasible
- Existing domain or subdomain

Do not assume unlimited free hosting resources.

Document storage, bandwidth, database and deployment considerations.

---

# 6. SYSTEM ARCHITECTURE

Implement the following architectural separation:

```text
PRIVATE ENGINEERING ENVIRONMENT
│
├── SIRTRUX CAD Agents
├── AutoCAD 2026
├── CATIA V5
└── Native engineering files
          │
          ▼
OFFLINE ASSET CONVERSION PIPELINE
│
├── Geometry export
├── Tessellation
├── Assembly hierarchy preservation
├── Coordinate and unit normalization
├── Material preparation
├── Kinematic metadata generation
└── Asset validation
          │
          ▼
APPROVED WEB ASSET PACKAGE
│
├── GLB / glTF
├── JSON metadata
├── SVG / PDF
├── WebP thumbnails
└── Verification reports
          │
          ▼
SUPABASE PLATFORM
│
├── PostgreSQL
├── Authentication
├── Storage
└── Row Level Security
          │
          ▼
SIRTRUX ENGINEERING PORTFOLIO
│
├── Public website
├── Engineering project gallery
├── Interactive 3D workspace
├── Assembly explorer
├── Kinematics engine
├── Technical documentation
└── Secure administration
          │
          ▼
NETLIFY DEPLOYMENT
```

The public portfolio must operate without access to:

- Local CAD applications
- Proprietary Python scripts
- MCP servers
- Automation worker queues
- Internal engineering prompts
- Private development environments

Only approved visualization assets and public metadata may be exposed.

---

# 7. BRAND IDENTITY AND DESIGN SYSTEM

## 7.1 Brand

Primary brand name:

**SIRTRUX**

Secondary identity:

**ENGINEERING PORTFOLIO**

Suggested primary tagline:

**Engineering beyond conventional design.**

Suggested supporting statement:

**Precision modeling. Intelligent automation. Interactive engineering.**

The identity should communicate:

- Precision
- Technical competence
- Mechanical engineering
- Modern software engineering
- Professionalism
- Industrial technology
- Innovation

## 7.2 Visual direction

Create a premium industrial engineering design language.

Take inspiration from the general design principles of professional CAD workspaces, engineering visualization products, industrial technology websites and technical dashboards.

Do not directly reproduce copyrighted product interfaces.

The design should use:

- Graphite backgrounds
- Deep slate surfaces
- Subtle technical grid patterns
- Metallic visual accents
- Restrained cyan and engineering blue highlights
- Thin technical borders
- Structured typography
- Generous spacing
- Precise alignment
- High-quality 3D presentation

Avoid:

- Excessive gradients
- Excessive glassmorphism
- Neon cyberpunk styling
- Generic purple AI themes
- Cartoon illustrations
- Excessive rounded cards
- Decorative animations that interfere with engineering work
- Generic SaaS dashboard appearance
- Large amounts of unnecessary text
- Artificial visual complexity

## 7.3 Proposed dark theme tokens

```css
--background: #0B1017;
--surface: #111923;
--surface-elevated: #18222E;
--surface-hover: #202D3A;
--border: #293746;
--border-strong: #3A4B5D;

--text-primary: #E8EDF3;
--text-secondary: #A0ADBC;
--text-muted: #728196;

--accent-primary: #69B9EA;
--accent-secondary: #38C7C0;

--success: #42C995;
--warning: #E6B65C;
--error: #EF7373;

--grid-line: rgba(120, 150, 180, 0.07);
```

These are initial design tokens. Refine them where necessary for accessibility and visual consistency.

## 7.4 Light theme

Implement a professional light theme with:

- Engineering paper backgrounds
- Neutral gray surfaces
- Dark graphite text
- Subtle technical grids
- Accessible blue accents

Theme preferences must persist locally.

Support system theme detection.

## 7.5 Typography

Use a combination of:

- Modern sans-serif typography for general content
- Technical monospace typography for measurements, specifications, identifiers and engineering data

Suggested fonts:

- Inter
- IBM Plex Sans
- IBM Plex Mono

Use a consistent typography scale.

Prefer locally hosted or bundled open-license fonts where practical.

## 7.6 Motion design

Use restrained, purposeful animations.

Examples:

- Page transitions
- Project card transitions
- Assembly separation
- Sidebar expansion
- Technical information reveal
- Model loading transitions

Respect reduced-motion preferences.

Do not animate every element.

---

# 8. APPLICATION ROUTES

Implement the following routes:

```text
/
 /projects
 /projects/:slug
 /workspace/:slug
 /lab
 /lab/:slug
 /sirtrux
 /benchmarks
 /about
 /contact
 /admin/login
 /admin
 /admin/projects
 /admin/projects/new
 /admin/projects/:id/edit
 /admin/assets
 /admin/benchmarks
 /admin/settings
```

Implement:

- Route-level lazy loading
- Proper navigation states
- Responsive navigation
- Breadcrumbs where appropriate
- Error boundaries
- Loading states
- Empty states
- Not-found page
- Unauthorized page

The application must support direct navigation and page refresh on nested routes when deployed to Netlify.

---

# 9. PUBLIC HOMEPAGE

Create a visually impressive homepage that establishes the SIRTRUX identity immediately.

## 9.1 Navigation

Include:

- SIRTRUX wordmark
- Projects
- Engineering Lab
- Technology
- Benchmarks
- About
- Contact
- Theme switcher

Use responsive mobile navigation.

## 9.2 Hero section

Include:

- Primary engineering tagline
- Concise professional introduction
- Featured mechanical model
- Interactive or lightweight 3D presentation
- Primary CTA: Explore Engineering Projects
- Secondary CTA: Discover SIRTRUX

The hero should prioritize actual engineering work.

Do not rely on unrelated stock images.

If actual CAD assets are unavailable, use a clearly identified procedural demonstration model.

## 9.3 Featured projects

Show selected engineering projects with:

- Thumbnail
- Project title
- Engineering category
- CAD software
- Project type
- Available visualization capabilities
- Link to project details
- Link to interactive workspace where applicable

## 9.4 Engineering capabilities

Show capabilities such as:

- 2D technical drafting
- 3D solid modeling
- Mechanical assemblies
- CAD automation
- Kinematic visualization
- Engineering verification
- Software development

## 9.5 Featured engineering workspace

Include an attractive preview of the interactive viewer.

Show:

- Model
- Assembly tree
- Component selection
- Exploded-view capability
- Animation capability

The preview should lead to a functional engineering workspace.

## 9.6 SIRTRUX technology introduction

Explain the proprietary CAD automation framework at a high level.

Do not disclose internal implementation details.

## 9.7 Professional identity

Present the project owner as a multidisciplinary professional combining mechanical engineering and software engineering.

Do not invent employment history, certifications, qualifications or experience.

## 9.8 Footer

Include:

- Navigation
- GitHub
- LinkedIn
- Existing portfolio links
- Contact link
- Copyright
- SIRTRUX branding

---

# 10. ENGINEERING PROJECT GALLERY

Create a searchable and filterable project collection.

Support project categories:

- 2D Drafting
- 3D Modeling
- Mechanical Components
- Mechanical Assemblies
- Mechanical Mechanisms
- CAD Automation
- Image-to-CAD
- Engineering Experiments

Support filters:

- CAD software
- Project category
- 2D or 3D
- Assembly availability
- Animation availability
- Documentation availability
- Verification availability

Support sorting:

- Newest
- Oldest
- Featured
- Alphabetical

Provide:

- Grid view
- List view
- Search
- Empty results state
- Loading skeletons
- Responsive layouts
- URL-persisted filter state where practical

Project data must come from a structured repository or database rather than individual hardcoded page components.

---

# 11. PROJECT DETAILS PAGE

Each project should support:

## 11.1 Overview

- Title
- Summary
- Engineering problem
- Objectives
- CAD software
- Project classification
- Completion date
- Project status

## 11.2 Visual presentation

- Hero image or 3D model
- Screenshot gallery
- Interactive viewer entry point
- Before-and-after comparison
- Exploded-view availability
- Animation availability

## 11.3 Technical specifications

Support structured engineering data:

- Dimensions
- Units
- Material designation, if known
- Component count
- Assembly count
- Geometry information
- Design constraints
- Engineering tolerances, if verified
- Modeling approach

## 11.4 Technical case study

Include:

- Problem statement
- Engineering requirements
- Design approach
- Automation approach
- Implementation
- Verification
- Results
- Limitations
- Lessons learned
- Future improvements

## 11.5 Documentation

Support:

- PDF engineering drawings
- SVG technical drawings
- Technical images
- Public reports
- Approved downloadable documents

## 11.6 Demonstration videos

Support embedded YouTube videos.

Include:

- Title
- Description
- Thumbnail
- Duration when supplied
- Lazy-loaded player

## 11.7 Related projects

Show relevant engineering projects based on category and metadata.

---

# 12. INTERACTIVE ENGINEERING WORKSPACE

The engineering workspace is the central feature of the application.

It must feel like a lightweight professional CAD visualization environment.

## 12.1 Desktop layout

```text
┌──────────────────────────────────────────────────────────┐
│ SIRTRUX | Project Name | Workspace Toolbar | Fullscreen  │
├────────────────┬─────────────────────────┬───────────────┤
│                │                         │               │
│ Assembly Tree  │                         │ Properties    │
│                │    3D VIEWPORT          │               │
│ Components     │                         │ Dimensions    │
│ Visibility     │    Interactive Model    │ Transform     │
│ Selection      │                         │ Metadata      │
│                │                         │               │
├────────────────┴─────────────────────────┴───────────────┤
│ Animation Timeline | Exploded View | Measurement Tools   │
├──────────────────────────────────────────────────────────┤
│ Units | Model Status | Rendering Statistics | Controls   │
└──────────────────────────────────────────────────────────┘
```

Provide collapsible side panels.

Support fullscreen mode.

## 12.2 Mobile layout

Adapt the workspace for smaller displays.

Use:

- Full-width viewport
- Collapsible component tree
- Bottom sheets or drawers
- Touch-friendly controls
- Simplified toolbars
- Responsive technical properties

Do not simply shrink the desktop workspace.

## 12.3 Model loading

Support:

- GLB files
- glTF files with validated dependencies
- Local development assets
- Approved remote storage assets
- Local browser import

Provide:

- Loading progress
- File validation
- Error recovery
- Unsupported format messages
- Model metadata
- Asset disposal when unloaded

Do not claim native DWG, CATPart or CATProduct browser import.

Explain that native formats require conversion.

## 12.4 Camera controls

Implement:

- Orbit
- Pan
- Zoom
- Fit to model
- Reset camera
- Perspective camera
- Orthographic camera
- Front view
- Rear view
- Left view
- Right view
- Top view
- Bottom view
- Isometric view

Implement smooth camera transitions where appropriate.

Include an orientation indicator or view cube.

## 12.5 Rendering modes

Implement:

- Shaded
- Wireframe
- Shaded with edges
- Transparent or X-ray
- Component isolation

Where appropriate, support:

- Material color overrides
- Background selection
- Grid visibility
- Axis visibility
- Ground plane
- Environment lighting
- Shadows

Clearly distinguish visual mesh edges from exact native CAD topology.

## 12.6 Component interaction

Implement:

- Hover highlighting
- Click selection
- Selection from assembly tree
- Visibility toggling
- Hide selected component
- Isolate selected component
- Show all components
- Reset selection
- Component metadata display

Selection in the viewport and assembly tree must remain synchronized.

## 12.7 Properties panel

Display available component information:

- Component name
- Stable identifier
- Parent assembly
- Instance identifier
- Position
- Rotation
- Bounding-box dimensions
- Material metadata
- Geometry statistics
- Engineering metadata

Do not invent missing metadata.

---

# 13. ASSEMBLY EXPLORER

Implement hierarchical assembly support.

Preserve:

- Parent-child relationships
- Unique component instances
- Shared geometry references
- Local transforms
- World transforms
- Component identifiers
- Display names

Do not rely exclusively on mesh names as unique identifiers.

Support:

- Expand and collapse
- Nested subassemblies
- Search
- Selection
- Visibility
- Isolation
- Component properties
- Assembly reset

The architecture must support repeated instances of the same part.

For example, two bearing supports may reference the same part geometry while maintaining different instance transformations.

## 13.1 Slider-crank assembly reference

The existing CATIA assembly contains seven distinct part types and eight component instances:

```text
SC_Assembly
├── Cylinder_Support
├── Cylinder
├── Bearing_Support_1
├── Bearing_Support_2
├── Crankshaft
├── Connecting_Rod
├── Piston
└── Wrist_Pin
```

The implementation must support this structure without hardcoding the viewer to this particular assembly.

## 13.2 Knuckle joint reference

```text
KJ_Assembly
├── Fork_End
├── Eye_End
├── Knuckle_Pin
├── Retaining_Collar
└── Locking_Pin
```

## 13.3 Hierarchical demonstration platform

```text
Mechanical_Mechanisms_Demo
├── Common_Base
├── Knuckle_Joint_Station
│   ├── Fork_End
│   ├── Eye_End
│   ├── Knuckle_Pin
│   ├── Retaining_Collar
│   └── Locking_Pin
└── Slider_Crank_Station
    ├── Cylinder_Support
    ├── Cylinder
    ├── Bearing_Support_1
    ├── Bearing_Support_2
    ├── Crankshaft
    ├── Connecting_Rod
    ├── Piston
    └── Wrist_Pin
```

Use these structures as development references.

Actual production hierarchy must be loaded from validated asset metadata.

---

# 14. EXPLODED VIEW ENGINE

Implement a reusable exploded-view system.

Required features:

- Assembled state
- Exploded state
- Adjustable explosion intensity
- Smooth transitions
- Reset to original assembly
- Per-component explosion directions
- Per-component explosion distances
- Nested assembly explosion
- Component visibility during explosion

Support an explosion slider from 0% to 100%.

## 14.1 Transformation requirements

Store original component transforms.

Calculate exploded transformations from the original state rather than accumulating offsets.

Prevent:

- Transformation drift
- Permanent geometry displacement
- Incorrect parent-child movement
- Duplicate explosion offsets

Support authored explosion metadata for precise engineering presentation.

Provide a generic bounding-box-based fallback when authored metadata is unavailable.

Clearly distinguish fallback automatic separation from an engineering-validated disassembly sequence.

## 14.2 Animation interaction

Exploded-view and kinematic animation states must not conflict.

For V1.0, use mutually exclusive mechanism playback and exploded-view modes unless a project explicitly defines compatible behavior.

Reset or restore transforms predictably when changing modes.

---

# 15. MECHANICAL KINEMATICS ENGINE

Implement a reusable, metadata-driven kinematics engine.

This is a major differentiating feature of the platform.

The engine must support mechanical movement of imported 3D components.

## 15.1 Supported joint types

Implement:

- Fixed joint
- Revolute joint
- Prismatic joint

Design extensible interfaces for future:

- Cylindrical joints
- Spherical joints
- Gear relationships
- Screw joints
- Universal joints
- Additional constrained mechanisms

Do not claim unsupported joint types are implemented.

## 15.2 Joint metadata

Support:

- Joint identifier
- Joint type
- Parent component
- Child component
- Pivot position
- Joint axis
- Coordinate space
- Initial position
- Initial rotation
- Minimum limit
- Maximum limit
- Units
- Motion relationship
- Driver configuration

Normalize axes and validate metadata.

Use quaternions or appropriate matrix transformations internally.

## 15.3 Animation controls

Implement:

- Play
- Pause
- Stop
- Reset
- Manual angle control
- Manual displacement control
- Timeline scrubbing
- Speed multiplier
- RPM control where appropriate
- Loop playback
- Current position display

Support speed presets:

- 0.25x
- 0.5x
- 1x
- 2x

Ensure frame-rate-independent motion.

## 15.4 Slider-crank mechanism

Implement a mathematically driven slider-crank demonstration.

For a conventional planar slider-crank with no slider-axis offset:

```text
r = crank radius
L = connecting rod length
θ = crank angle in radians

x(θ) = r cos(θ) + sqrt(L² - r² sin²(θ))

Stroke = 2r
```

For the default demonstration:

- Validate that L > r.
- Calculate crank pin position.
- Calculate piston pin position.
- Calculate connecting rod orientation.
- Maintain constant connecting rod length.
- Maintain the piston on its translation axis.
- Rotate the crankshaft around its defined axis.
- Keep the wrist pin aligned with the piston.
- Keep fixed supports stationary.

Do not animate the piston independently using an arbitrary sine wave.

The actual CATIA mechanism is vertically oriented. Therefore, implement the mathematics in a local mechanism coordinate system and transform the resulting positions into the imported model coordinate system.

Support metadata for:

- Crankshaft axis
- Crank center
- Crank radius
- Connecting rod length
- Piston translation axis
- Wrist pin location
- Rest transforms
- Motion limits

For an offset slider-crank, require the appropriate alternative mathematical model rather than silently applying the zero-offset equation.

## 15.5 Knuckle joint demonstration

Support a revolute movement demonstration using:

- Defined knuckle pin axis
- Fixed component
- Rotating component
- Authored angular limits
- Manual angle control

Do not assume unrestricted 360-degree rotation.

Do not claim collision-free motion without collision verification.

## 15.6 Keyframe animation

In addition to procedural kinematics, support imported glTF animation clips.

Provide:

- Clip selection
- Playback
- Pause
- Scrubbing
- Speed adjustment
- Reset

Keep procedural kinematics and imported animation modes logically separate.

## 15.7 Engineering verification

Add automated tests for:

- Constant connecting rod length
- Correct piston stroke
- Correct crank radius
- Piston axis alignment
- Joint limit enforcement
- Repeatable reset
- No cumulative transform drift
- Motion consistency at different frame rates
- Correct parent-child transformations

Evaluate at minimum:

```text
0°
45°
90°
135°
180°
225°
270°
315°
360°
```

Also test intermediate angles across the complete cycle.

These tests verify the web kinematics implementation.

They must not be presented as verification of the original CATIA assembly unless genuine comparison data is supplied.

## 15.8 Scope limitations

V1.0 kinematics is a visualization system.

It is not:

- Finite element analysis
- Stress analysis
- Thermal simulation
- Computational fluid dynamics
- Dynamic force analysis
- Manufacturing certification
- A general-purpose CAD constraint solver

Communicate this distinction in technical documentation.

---

# 16. ENGINEERING MEASUREMENT TOOLS

Implement mesh-based inspection tools.

## 16.1 Distance measurement

Allow users to select two points on the model surface.

Display:

- Distance
- Measurement line
- Selected points
- Units
- Clear measurement action

## 16.2 Bounding-box measurement

Display:

- Width
- Height
- Depth
- Overall model dimensions
- Selected component dimensions

## 16.3 Units

Support:

- Millimeters
- Centimeters
- Meters
- Inches

Use meters as the internal glTF/Three.js world-unit convention for normalized assets.

Use explicit conversion metadata for engineering units.

Never assume that one imported mesh unit equals one millimeter.

If the source unit is unknown:

- Display an unverified-scale warning.
- Disable authoritative engineering measurements.
- Allow explicit scale calibration where appropriate.

## 16.4 Accuracy limitations

Mesh measurements are approximate.

Do not claim native CAD-level dimensional accuracy.

Display source CAD dimensions separately from mesh-derived measurements.

---

# 17. SECTION VIEW AND INTERNAL INSPECTION

Implement clipping-plane-based section views.

Support:

- X-axis section
- Y-axis section
- Z-axis section
- Adjustable clipping position
- Invert clipping direction
- Enable and disable section view
- Reset

The section view should allow inspection of internal mechanical geometry.

Clearly distinguish visual clipping from a true CAD Boolean section operation.

Do not fabricate closed section surfaces or exact section-area measurements.

---

# 18. ENGINEERING LAB

Create a dedicated Engineering Lab page.

The purpose is to allow visitors to interact with engineering concepts.

Initial experiments:

1. Slider-crank mechanism
2. Knuckle joint articulation
3. Mechanical assembly explosion
4. Component isolation
5. Technical measurement demonstration

The Engineering Lab should reuse the same rendering, assembly and kinematics infrastructure as the main workspace.

Do not build separate incompatible engines for each experiment.

Where genuine assets are unavailable, label demonstrations as procedural or illustrative.

---

# 19. 2D ENGINEERING DRAWING VIEWER

Implement support for:

- SVG drawings
- PDF drawings
- PNG and WebP technical images

Features:

- Zoom
- Pan
- Fit to screen
- Reset
- Fullscreen
- Page navigation for PDFs
- Download where authorized
- Drawing metadata
- Drawing title
- Sheet size
- Revision
- Units
- Scale information

Provide a professional drawing presentation environment.

Preserve readability of:

- Dimensions
- Engineering annotations
- Centerlines
- Hidden lines
- Title blocks
- Section indicators

Sanitize SVG content before rendering.

Do not execute scripts or embedded unsafe content.

Do not attempt to parse DWG directly in the browser.

---

# 20. BEFORE-AND-AFTER COMPARISON

Implement an engineering comparison component.

Support:

- Reference image versus generated CAD model
- Original drawing versus final drawing
- Input geometry versus output geometry
- Assembled versus exploded presentation

Provide:

- Side-by-side comparison
- Adjustable image comparison slider
- Independent captions
- Technical explanation

Only enable synchronized 3D comparison where model compatibility has been established.

---

# 21. PERFORMANCE AND BENCHMARK DASHBOARD

Create a professional engineering performance dashboard.

Support genuine metrics such as:

- Execution time
- Number of operations
- Successful operations
- Failed operations
- Blocked operations
- Verification results
- Component count
- Assembly count
- Manual execution time, when measured
- Automated execution time, when measured

Support benchmark records for:

- AutoCAD
- CATIA
- Different SIRTRUX versions
- Different engineering projects

Implement:

- Summary metrics
- Execution-time charts
- Success-rate charts
- Version comparisons
- Detailed benchmark tables
- Source and verification metadata

Use consistent definitions for success rates.

Do not silently exclude failures or blocked operations from reports.

Do not fabricate time savings or productivity improvements.

Where no verified benchmark data exists, show an empty state or clearly labeled demonstration data.

---

# 22. SIRTRUX PRODUCT PAGE

Create a dedicated product showcase page.

Present SIRTRUX CAD Agents as a proprietary AI-assisted CAD automation framework.

Describe public-facing capabilities:

- Intelligent drafting
- 3D geometry generation
- Mechanical component modeling
- Assembly construction
- Multi-CAD workflows
- Controlled automation
- Engineering verification
- Human oversight

Use high-level architecture diagrams.

Do not expose:

- Proprietary source code
- Internal system prompts
- Private repositories
- Worker implementation
- Internal queue structures
- Private API endpoints
- Security-sensitive logs
- Credentials

Support future additions:

- Product documentation
- Product demonstrations
- Early-access inquiries
- Commercial licensing information
- Product version history

Do not implement payment systems in V1.0.

---

# 23. CAD ASSET CONVERSION PIPELINE

Create a documented, independent asset preparation pipeline.

The browser must consume web-compatible engineering assets.

## 23.1 Native source formats

Potential source formats:

- DWG
- DXF
- CATPart
- CATProduct
- STEP
- STL
- OBJ

Support depends on available local software, export capabilities and licensing.

Do not claim that all formats are directly supported by a single converter.

## 23.2 Target formats

Use:

- GLB as the preferred 3D delivery format
- glTF as an alternative
- SVG for vector drawings
- PDF for technical documents
- WebP for thumbnails
- JSON for engineering metadata

## 23.3 Recommended conversion workflow

```text
Native CAD
    ↓
Supported CAD export
    ↓
STEP or another appropriate intermediate
    ↓
CAD tessellation
    ↓
Assembly hierarchy reconstruction or preservation
    ↓
Coordinate normalization
    ↓
Unit normalization
    ↓
Material preparation
    ↓
GLB export
    ↓
Asset optimization
    ↓
Metadata generation
    ↓
Validation
    ↓
Portfolio import
```

Evaluate available open-source tools:

- FreeCAD
- Open Cascade
- Blender
- glTF Transform

Do not assume Blender can directly import STEP without an appropriate conversion tool or extension.

Do not require paid CAD translation services.

## 23.4 Conversion requirements

Preserve where available:

- Component identity
- Assembly hierarchy
- Instance transformations
- Part orientation
- Engineering scale
- Material metadata
- Named components
- Local coordinate systems

Native CAD constraints, feature history and exact B-rep geometry may not survive mesh conversion.

Store necessary motion and engineering information separately.

## 23.5 Optimization

Support documented workflows for:

- Mesh simplification
- Geometry deduplication
- Shared mesh instances
- Texture optimization
- Mesh compression
- Thumbnail generation

Do not apply destructive simplification to original native files.

Preserve engineering geometry sufficiently for the intended visualization.

## 23.6 Asset validation scripts

Create scripts to validate:

- GLB/glTF structure
- Required metadata
- Component references
- Unique instance identifiers
- Transform validity
- Unit declarations
- File sizes
- Missing dependencies
- Animation metadata
- Manifest compatibility

Use Python or TypeScript where appropriate.

Do not install or modify local CAD software automatically.

If genuine CAD assets are unavailable, complete the validator and document the conversion workflow using development fixtures.

---

# 24. ENGINEERING ASSET PACKAGE STANDARD

Define a versioned SIRTRUX engineering asset package.

Example:

```text
slider-crank-mechanism/
├── manifest.json
├── assembly.glb
├── assembly-tree.json
├── kinematics.json
├── exploded-view.json
├── specifications.json
├── verification.json
├── drawings/
│   └── engineering-drawing.pdf
├── images/
│   ├── thumbnail.webp
│   └── assembly-preview.webp
└── documentation/
    └── case-study.md
```

## 24.1 Manifest

The manifest must define:

- Schema version
- Project identifier
- Project title
- Slug
- Description
- CAD source software
- Model path
- Asset references
- Source units
- Normalized units
- Coordinate system
- Assembly metadata reference
- Kinematics metadata reference
- Explosion metadata reference
- Documentation references
- Publication status
- Data provenance

Use JSON Schema or Zod for validation.

## 24.2 Example manifest

```json
{
  "schemaVersion": "1.0.0",
  "projectId": "slider-crank-demo",
  "slug": "slider-crank-mechanism",
  "title": "Slider-Crank Mechanism",
  "category": "mechanical-mechanisms",
  "source": {
    "software": "CATIA V5",
    "provenance": "owner-supplied"
  },
  "model": {
    "path": "assembly.glb",
    "format": "glb",
    "sourceUnit": "mm",
    "normalizedUnit": "m",
    "upAxis": "Y"
  },
  "metadata": {
    "assembly": "assembly-tree.json",
    "kinematics": "kinematics.json",
    "explodedView": "exploded-view.json",
    "specifications": "specifications.json",
    "verification": "verification.json"
  },
  "publication": {
    "status": "draft",
    "allowDownload": false
  }
}
```

This is a schema example, not proof that the actual CATIA assets have been converted.

## 24.3 Package import

Implement:

- Manifest validation
- Asset existence validation
- Duplicate identifier detection
- Metadata validation
- Import preview
- Error reporting
- Draft project creation
- Publication confirmation

If ZIP import is implemented:

- Prevent path traversal.
- Limit compressed and decompressed sizes.
- Limit file count.
- Reject unsafe file types.
- Protect against decompression bombs.
- Reject unsupported external asset references.

---

# 25. LOCAL MODEL IMPORT

Provide a local engineering model inspection feature.

Users should be able to select or drag and drop supported GLB files into the viewer.

Support glTF packages where all dependencies can be safely resolved.

Requirements:

- Validate file type.
- Validate file size.
- Show loading progress.
- Display parsing errors.
- Create a temporary model session.
- Dispose of resources when the session ends.
- Do not upload local files automatically.
- Do not persist local files without explicit authorization.

Clearly communicate that local inspection is separate from publishing a project.

For V1.0, prefer GLB because it is generally easier to distribute as a self-contained asset.

---

# 26. SUPABASE DATABASE ARCHITECTURE

Create SQL migrations for the following logical entities.

## 26.1 profiles

Fields:

- id
- display_name
- avatar_url
- role
- created_at
- updated_at

Role changes must not be writable by ordinary users.

## 26.2 projects

Fields:

- id
- slug
- title
- summary
- description
- category
- cad_software
- project_type
- status
- featured
- thumbnail_asset_id
- completion_date
- provenance
- created_at
- updated_at
- published_at

## 26.3 project_assets

Fields:

- id
- project_id
- asset_type
- storage_bucket
- storage_path
- mime_type
- file_size
- checksum
- display_name
- visibility
- metadata
- created_at

## 26.4 project_components

Fields:

- id
- project_id
- parent_component_id
- instance_key
- geometry_reference
- display_name
- component_type
- transform
- metadata

## 26.5 project_specifications

Fields:

- id
- project_id
- label
- value
- unit
- source
- verification_status
- display_order

## 26.6 project_kinematics

Fields:

- id
- project_id
- schema_version
- configuration
- created_at
- updated_at

## 26.7 project_exploded_views

Fields:

- id
- project_id
- schema_version
- configuration
- created_at
- updated_at

## 26.8 project_documents

Fields:

- id
- project_id
- asset_id
- document_type
- title
- revision
- display_order

## 26.9 project_videos

Fields:

- id
- project_id
- provider
- video_identifier
- title
- description
- display_order

## 26.10 benchmark_runs

Fields:

- id
- project_id
- cad_software
- framework_version
- execution_time_ms
- total_operations
- successful_operations
- failed_operations
- blocked_operations
- verification_status
- provenance
- report_asset_id
- created_at

## 26.11 site_settings

Store public-safe configurable website settings.

Do not store secrets in public-readable configuration.

## 26.12 audit_events

Store relevant administrative events:

- Actor
- Action
- Resource
- Timestamp
- Safe metadata

Avoid recording credentials or sensitive payloads.

## 26.13 Database requirements

Implement:

- UUID primary keys
- Foreign keys
- Appropriate indexes
- Unique slugs
- Validated status fields
- Referential integrity
- Timestamps
- Safe deletion policies
- JSONB for flexible engineering metadata
- Row Level Security

Generate TypeScript database types.

Avoid excessive normalization where versioned JSON metadata is more appropriate.

Document the final schema and any justified deviations.

---

# 27. AUTHENTICATION AND AUTHORIZATION

Use Supabase Auth.

V1.0 public visitors do not require accounts.

Administrative access must be restricted to authorized administrators.

Implement:

- Admin login
- Logout
- Session restoration
- Protected admin routes
- Unauthorized state
- Session expiration handling

Do not rely solely on frontend route guards.

Enforce authorization through:

- PostgreSQL Row Level Security
- Storage policies
- Server-side authorization for privileged operations

Do not expose a public administrator registration workflow.

Document secure initial administrator provisioning.

Never include Supabase service-role credentials in frontend environment variables.

---

# 28. STORAGE ARCHITECTURE

Design storage separation for:

- Public project thumbnails
- Approved public visualization models
- Approved public drawings
- Private draft assets
- Private verification reports
- Administrative uploads

Use public storage only for explicitly approved public assets.

Use private storage and signed URLs where appropriate.

Publishing a database record must not automatically expose unrelated private files.

Ensure draft projects remain inaccessible to unauthenticated users.

Validate file types, sizes and metadata.

Use configurable upload limits.

Document the impact of large 3D assets on free-tier storage and bandwidth.

Remember that any 3D model delivered to a public browser may be extracted, even when download buttons are disabled.

Never treat disabled download controls as intellectual property protection.

---

# 29. ADMIN DASHBOARD

Build a functional administration workspace.

## 29.1 Dashboard overview

Show:

- Published projects
- Draft projects
- Available assets
- Benchmark records
- Recent administrative activity

## 29.2 Project management

Support:

- Create project
- Edit project
- Save draft
- Preview project
- Publish project
- Unpublish project
- Archive project

Require explicit confirmation for destructive deletion.

## 29.3 Asset management

Support:

- Upload
- Preview
- Validate
- Assign to project
- Replace asset
- Update metadata
- Remove asset with confirmation

Prevent accidental deletion of assets referenced by published projects.

## 29.4 Engineering metadata editor

Support editing:

- Technical specifications
- Component metadata
- Assembly hierarchy metadata
- Kinematic configuration
- Exploded-view configuration
- Documentation
- Video references
- Verification records

Provide structured forms and validated JSON editing where appropriate.

## 29.5 Publishing workflow

Implement:

```text
Draft
  ↓
Asset validation
  ↓
Metadata validation
  ↓
Preview
  ↓
Explicit publication approval
  ↓
Published
```

A project must not be published if required assets or metadata are invalid.

## 29.6 Benchmark management

Allow authorized administrators to add genuine benchmark records.

Support provenance and report references.

## 29.7 Site settings

Allow editing of appropriate public-facing content:

- Hero text
- Featured projects
- Public contact information
- Social links
- Product description

Do not allow arbitrary executable HTML or JavaScript.

---

# 30. DEVELOPMENT MODE WITHOUT SUPABASE

The application must run locally before Supabase credentials are configured.

Implement a repository abstraction supporting:

- Local development fixtures
- Supabase-backed production data

Provide an explicit development-mode indicator.

Do not pretend that local fixture data is persisted to Supabase.

Provide:

- Sample project records
- Procedural engineering demonstration models
- Example assembly metadata
- Example kinematic metadata
- Example exploded-view metadata
- Example technical documentation

Disable or clearly label backend-dependent administrative actions when no backend is configured.

Never create a production authentication bypass.

Production builds must not silently fall back to insecure mock authentication.

---

# 31. REQUIRED DEVELOPMENT FIXTURES

Create lightweight, clearly labeled demonstration assets.

## Fixture A: Mechanical flange

Demonstrate:

- Model loading
- Camera controls
- Shaded rendering
- Wireframe
- Measurement
- Technical metadata

## Fixture B: Nut-bolt-washer assembly

Demonstrate:

- Multiple components
- Assembly hierarchy
- Component selection
- Visibility
- Exploded view

## Fixture C: Knuckle joint

Demonstrate:

- Revolute joint
- Pivot definition
- Angular limits
- Component isolation

## Fixture D: Slider-crank mechanism

Demonstrate:

- Crankshaft rotation
- Connecting rod movement
- Piston translation
- Wrist pin alignment
- RPM control
- Mathematical kinematics

## Fixture E: Hierarchical mechanical demonstration platform

Demonstrate:

- Master assembly
- Nested subassemblies
- Shared component instances
- Independent mechanism controls
- Assembly tree navigation

These fixtures must be replaceable by genuine imported CAD assets without rewriting the viewer.

---

# 32. SECURITY REQUIREMENTS

Implement security throughout the application.

Required protections:

- Row Level Security
- Storage access policies
- Administrative authorization
- Input validation
- Output sanitization
- Safe Markdown rendering
- Safe SVG handling
- File upload validation
- Restricted external URLs
- Content Security Policy
- Appropriate security headers
- Safe environment variable handling
- Dependency vulnerability review
- Protection against unsafe redirects
- Protection against path traversal
- Resource limits for imported files

Do not execute imported model scripts or arbitrary user-provided code.

Restrict glTF external resources to approved origins or validated local files.

Do not automatically fetch arbitrary URLs contained in uploaded metadata.

Do not expose:

- Internal filesystem paths
- Database credentials
- Service-role keys
- Proprietary source code
- Confidential engineering reports
- Unpublished project assets

Document the threat model.

---

# 33. PERFORMANCE REQUIREMENTS

The application must remain responsive on ordinary desktop and mobile hardware.

Implement:

- Route-level code splitting
- Lazy loading of 3D libraries
- Lazy loading of PDF viewers
- Lazy loading of videos
- Optimized thumbnails
- Efficient geometry reuse
- Appropriate texture sizes
- Adaptive device pixel ratio
- Resource disposal
- Efficient animation updates
- Reduced rendering when inactive
- WebGL capability detection
- Graceful fallback when WebGL is unavailable

Use on-demand rendering for static inspection where practical.

Use continuous rendering only when required for animation or interaction.

Avoid unnecessary post-processing.

Avoid loading every engineering model on the homepage.

## Initial performance targets

Treat these as targets, not guaranteed results:

- Fast initial homepage rendering
- Lighthouse accessibility score of at least 90 where practical
- Lighthouse performance score of at least 85 for non-3D pages under documented test conditions
- Smooth interaction for lightweight demonstration models
- Stable memory usage across repeated model loading
- No persistent WebGL resource leaks

Document test hardware, browser and asset complexity when reporting performance.

---

# 34. ACCESSIBILITY

Implement:

- Semantic HTML
- Keyboard navigation
- Visible focus states
- Accessible form labels
- Accessible dialogs
- Appropriate ARIA attributes
- Sufficient color contrast
- Reduced-motion support
- Screen-reader-friendly engineering metadata
- Text alternatives for visual content

The assembly tree must be keyboard navigable.

Provide non-3D alternatives for important project information.

Do not make engineering documentation accessible exclusively through a WebGL canvas.

---

# 35. SEO AND PROFESSIONAL DISCOVERABILITY

Implement:

- Page-specific titles
- Meta descriptions
- Canonical URLs
- Open Graph metadata
- Social sharing images
- Sitemap
- robots.txt
- Structured data where appropriate
- Semantic page structure

Because the frontend uses Vite and React Router, evaluate static prerendering for public routes.

Do not assume client-side metadata alone guarantees correct social previews or search indexing.

If full prerendering of database-driven project pages requires a later build integration, document that limitation.

Prevent administrative pages from being intentionally indexed.

Do not treat robots.txt as a security mechanism.

---

# 36. CONTACT AND PROFESSIONAL LINKS

Implement a professional contact page.

Include:

- LinkedIn
- GitHub
- Existing personal website
- Existing portfolio website
- Configurable contact information
- Recruitment inquiries
- Engineering collaboration inquiries
- SIRTRUX product inquiries

Do not invent the owner's email address.

If a contact form is implemented, use a real configured submission mechanism.

Do not display a fake success message when no submission backend exists.

Provide spam protection and appropriate privacy considerations.

---

# 37. REPOSITORY STRUCTURE

Use a scalable feature-oriented architecture.

Suggested structure:

```text
sirtrux-engineering-portfolio/
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── LICENSE.md
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── netlify.toml
│
├── docs/
│   ├── MASTER_SPECIFICATION.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── FEATURE_REQUIREMENTS.md
│   ├── CAD_ASSET_PIPELINE.md
│   ├── ASSET_PACKAGE_SCHEMA.md
│   ├── KINEMATICS_ENGINE.md
│   ├── DATABASE_SCHEMA.md
│   ├── SECURITY.md
│   ├── ACCEPTANCE_TESTS.md
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── DEPLOYMENT.md
│   ├── ADMIN_GUIDE.md
│   └── IMPLEMENTATION_STATUS.md
│
├── public/
│   ├── icons/
│   ├── fonts/
│   ├── fixtures/
│   └── robots.txt
│
├── src/
│   ├── app/
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── common/
│   │
│   ├── features/
│   │   ├── projects/
│   │   ├── viewer/
│   │   │   ├── camera/
│   │   │   ├── rendering/
│   │   │   ├── loaders/
│   │   │   ├── selection/
│   │   │   ├── materials/
│   │   │   └── controls/
│   │   ├── assemblies/
│   │   ├── exploded-view/
│   │   ├── kinematics/
│   │   │   ├── core/
│   │   │   ├── joints/
│   │   │   ├── mechanisms/
│   │   │   ├── transforms/
│   │   │   └── playback/
│   │   ├── measurements/
│   │   ├── section-view/
│   │   ├── drawings/
│   │   ├── documentation/
│   │   ├── benchmarks/
│   │   ├── authentication/
│   │   └── administration/
│   │
│   ├── pages/
│   ├── hooks/
│   ├── stores/
│   ├── repositories/
│   ├── schemas/
│   ├── types/
│   ├── lib/
│   ├── utils/
│   ├── styles/
│   └── main.tsx
│
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── seed.sql
│
├── scripts/
│   ├── asset-validation/
│   ├── asset-conversion/
│   └── release/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
│
└── release/
```

Adapt this structure when justified.

Avoid creating excessive empty directories.

Maintain clear boundaries between rendering, engineering calculations, data access and user interface components.

---

# 38. ENVIRONMENT CONFIGURATION

Create `.env.example`.

Include only necessary public configuration.

Example:

```env
VITE_APP_NAME=SIRTRUX Engineering Portfolio
VITE_APP_URL=http://localhost:5173

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

VITE_DATA_MODE=local
```

Use the appropriate current Supabase public client key configuration.

Document configuration changes where needed.

Never include:

- Actual credentials
- Private API keys
- Service-role keys
- Database passwords
- Personal access tokens

Validate environment configuration at startup.

Provide clear error messages for invalid production configuration.

---

# 39. TESTING AND ACCEPTANCE CRITERIA

## 39.1 Application tests

Verify:

- Homepage loads.
- Navigation works.
- All implemented routes load.
- Responsive layouts work.
- Theme switching works.
- Search works.
- Filters work.
- Project details render.
- Invalid routes show appropriate errors.
- No unexpected browser console errors occur.

## 39.2 3D viewer tests

Verify:

- Valid GLB loads.
- Invalid files are rejected.
- Loading state appears.
- Camera controls work.
- Standard views work.
- Model fitting works.
- Component selection works.
- Visibility toggles work.
- Isolation works.
- Model reset works.
- Fullscreen works.
- Resources are released when models unload.

## 39.3 Assembly tests

Verify:

- Hierarchy loads correctly.
- Nested assemblies render correctly.
- Repeated part instances remain distinct.
- Selection synchronizes with the assembly tree.
- Original transforms are preserved.
- Explosion intensity works.
- Reset restores the original assembly.
- Repeated explosion cycles do not accumulate drift.

## 39.4 Kinematics tests

Verify:

- Joint metadata validation.
- Revolute movement.
- Prismatic movement.
- Fixed component behavior.
- Joint limit enforcement.
- Slider-crank mathematical correctness.
- Connecting rod length invariance.
- Piston stroke correctness.
- Playback speed.
- Timeline scrubbing.
- Repeatable reset.
- Frame-rate independence.

## 39.5 Documentation tests

Verify:

- PDF rendering.
- SVG rendering.
- Image rendering.
- Zoom and pan.
- Page navigation.
- Download authorization.
- Safe content handling.

## 39.6 Database and security tests

Verify:

- Public users can access published public records.
- Public users cannot access drafts.
- Public users cannot modify records.
- Unauthorized users cannot access admin data.
- Authorized administrators can manage permitted records.
- Private assets remain private.
- Storage policies are enforced.
- Invalid uploads are rejected.
- Secrets are not included in the frontend build.

Use a configured local or dedicated test Supabase environment for integration tests.

Do not run destructive tests against production data.

## 39.7 Build acceptance

Run:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

Create these scripts where appropriate.

Report actual results.

Do not claim a test passed if it was skipped, blocked or not executed.

---

# 40. IMPLEMENTATION PHASES

Execute the following phases sequentially.

## Phase 0 — Preflight and architecture

Tasks:

- Inspect current workspace.
- Confirm repository isolation.
- Inspect Node.js and npm availability.
- Establish dependency compatibility.
- Create AGENTS.md.
- Create architecture documentation.
- Create implementation status tracking.
- Define asset schemas.
- Define design system.
- Define acceptance tests.

Deliverable:

Documented architecture and implementation plan.

## Phase 1 — Application foundation

Tasks:

- Initialize React and TypeScript.
- Configure Vite.
- Configure Tailwind.
- Configure routing.
- Implement theme system.
- Implement navigation.
- Implement homepage.
- Implement project gallery.
- Implement initial page layouts.
- Establish responsive design.

Deliverable:

Functional professional website foundation.

## Phase 2 — Interactive 3D viewer

Tasks:

- Configure Three.js and React Three Fiber.
- Implement GLB loading.
- Implement local import.
- Implement camera controls.
- Implement rendering modes.
- Implement selection.
- Implement loading and error states.
- Create flange demonstration fixture.

Deliverable:

Functional reusable engineering viewer.

## Phase 3 — Assembly workspace

Tasks:

- Implement assembly tree.
- Implement nested hierarchy.
- Implement component properties.
- Implement visibility and isolation.
- Implement exploded-view engine.
- Implement measurement tools.
- Implement section views.
- Create assembly demonstration fixtures.

Deliverable:

Functional engineering assembly workspace.

## Phase 4 — Kinematics engine

Tasks:

- Implement joint interfaces.
- Implement revolute joints.
- Implement prismatic joints.
- Implement slider-crank mathematics.
- Implement knuckle joint movement.
- Implement animation playback.
- Implement timeline and RPM controls.
- Implement mathematical verification tests.
- Implement Engineering Lab.

Deliverable:

Functional mechanical motion visualization.

## Phase 5 — Engineering content

Tasks:

- Implement technical project details.
- Implement PDF and SVG viewers.
- Implement case studies.
- Implement video demonstrations.
- Implement before-and-after comparison.
- Implement benchmark dashboard.
- Implement SIRTRUX product page.

Deliverable:

Complete public-facing engineering portfolio.

## Phase 6 — Supabase and administration

Tasks:

- Implement SQL migrations.
- Implement Row Level Security.
- Implement storage policies.
- Implement authentication.
- Implement repository integration.
- Implement admin dashboard.
- Implement project management.
- Implement asset upload and validation.
- Implement publishing workflow.

Deliverable:

Database-driven portfolio with secure administration.

## Phase 7 — Optimization and production preparation

Tasks:

- Review architecture.
- Review security.
- Review accessibility.
- Optimize performance.
- Run automated tests.
- Run production build.
- Verify Netlify configuration.
- Verify documentation.
- Create release package.

Deliverable:

SIRTRUX Engineering Portfolio V1.0 release candidate.

## Phase 8 — Genuine CAD asset integration

Execute when the owner supplies approved engineering assets.

Tasks:

- Validate actual CAD conversion workflow.
- Import genuine flange model.
- Import genuine fastener assembly.
- Import genuine knuckle joint.
- Import genuine slider-crank assembly.
- Import hierarchical mechanical demonstration platform.
- Verify component hierarchy.
- Verify model scale.
- Verify motion pivots.
- Compare web visualization against supplied CAD reference poses.
- Replace relevant development fixtures.

Deliverable:

Portfolio populated with genuine SIRTRUX engineering projects.

If actual CAD files are unavailable, mark Phase 8 as BLOCKED — OWNER ASSETS REQUIRED.

Do not fabricate successful integration.

---

# 41. AUTONOMOUS EXECUTION POLICY

Routine low-risk development operations are authorized within the new portfolio workspace.

Automatically perform:

- File creation
- Source code editing
- Dependency installation
- Local configuration
- Local testing
- Linting
- Type checking
- Build execution
- Documentation updates
- Bug fixes
- Non-destructive refactoring

Require explicit owner approval before:

- Deleting existing unrelated files
- Modifying the proprietary CAD Agents repository
- Accessing private credentials
- Uploading private engineering files
- Publishing the application publicly
- Creating paid resources
- Changing system-level settings
- Running destructive database migrations
- Pushing to a remote repository
- Installing system-level CAD conversion software
- Disabling security controls

Do not repeatedly request approval for routine development actions already authorized.

Respect sandbox and tool permission boundaries.

---

# 42. PHASE GATING AND ERROR RECOVERY

At the end of each phase:

1. Review completed implementation.
2. Run relevant acceptance tests.
3. Fix discovered defects.
4. Update implementation status.
5. Record unresolved issues.
6. Record architectural decisions.
7. Continue to the next phase when required gates pass.

Use status values:

```text
PASS
PARTIAL
FAIL
BLOCKED
NOT_STARTED
```

If a noncritical feature is blocked:

- Document the blocker.
- Continue independent work where safe.
- Do not mark the blocked feature complete.

If a critical architectural or security issue occurs:

- Stop dependent implementation.
- Diagnose the issue.
- Resolve it or request necessary owner input.

Do not stop after generating a plan.

Begin actual implementation.

Do not stop after Phase 1 merely to ask whether to continue.

Continue through authorized phases while execution capacity and dependencies permit.

If execution limits prevent completion, leave a detailed continuation report in `docs/IMPLEMENTATION_STATUS.md`.

---

# 43. IMPLEMENTATION STATUS REPORTING

Maintain:

```text
docs/IMPLEMENTATION_STATUS.md
```

For every phase, record:

- Phase identifier
- Status
- Implemented features
- Files created
- Important files modified
- Dependencies added
- Tests executed
- Test results
- Known limitations
- Outstanding blockers
- Next recommended action

Maintain:

```text
CHANGELOG.md
```

Record significant implementation changes.

Do not use vague statements such as "everything works perfectly."

Report verifiable outcomes.

---

# 44. NETLIFY DEPLOYMENT CONFIGURATION

Create a valid `netlify.toml`.

Configure:

- Build command
- Publish directory
- SPA route handling
- Appropriate security headers
- Asset caching where safe

Example baseline:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Adapt this configuration for prerendered pages or functions if implemented.

Document:

- GitHub repository connection
- Netlify environment variables
- Supabase setup
- Database migrations
- Storage policies
- Initial administrator setup
- Custom domain configuration
- Production smoke tests

Do not deploy automatically.

---

# 45. RELEASE PACKAGING

Create a release packaging script.

Target archive:

```text
SIRTRUX-Engineering-Portfolio-V1.0.0.zip
```

Include:

- Application source code
- Package manifest
- Package lockfile
- Configuration files
- Documentation
- Database migrations
- Asset schemas
- Development fixtures
- Tests
- Deployment instructions
- Environment example
- Release manifest

Exclude:

- node_modules
- .git
- Actual environment files
- Credentials
- Private CAD files
- Proprietary automation source code
- Temporary files
- Unnecessary caches
- Confidential logs

Optionally provide a separate production build archive.

Validate archive contents.

Verify that the source archive can be extracted into a clean directory and built using documented commands.

Generate a SHA-256 checksum for the release archive.

If mandatory release acceptance tests fail, label the archive as a development build or release candidate rather than a verified stable release.

---

# 46. REQUIRED DOCUMENTATION

The final repository must include documentation explaining:

1. Application overview
2. Installation
3. Local development
4. Technology stack
5. System architecture
6. Design system
7. Viewer architecture
8. Assembly hierarchy
9. Kinematics engine
10. CAD conversion workflow
11. Asset package schema
12. Engineering units
13. Supabase configuration
14. Database schema
15. Storage configuration
16. Administrator setup
17. Project publishing
18. Security boundaries
19. Testing
20. Netlify deployment
21. Known limitations
22. Future development roadmap

The owner must be able to maintain the application without depending on the original coding agent.

---

# 47. FINAL ACCEPTANCE REQUIREMENTS

The implementation is acceptable when:

- The website has a distinct premium industrial design.
- The application is responsive.
- Public pages are functional.
- The project gallery is functional.
- The 3D viewer loads supported assets.
- Local model import works.
- Camera controls work.
- Assembly hierarchy works.
- Component selection and isolation work.
- Exploded views work.
- Measurement tools work with known units.
- Section views work.
- Slider-crank motion is mathematically correct.
- Knuckle joint articulation works.
- Technical documentation is accessible.
- PDF and SVG drawings can be inspected.
- Video demonstrations work.
- Benchmark records support genuine data.
- Supabase integration is implemented.
- Administrative access is protected.
- Project publishing is implemented.
- Proprietary code remains isolated.
- Production build succeeds.
- Required tests are executed and reported.
- Deployment instructions are complete.
- Release archive is generated and validated.

Any requirement dependent on missing owner assets or credentials must be explicitly identified as blocked.

Do not replace missing production functionality with deceptive demonstrations.

---

# 48. FINAL DELIVERY REPORT

At the end of implementation, provide a comprehensive report containing:

## A. Executive summary

- What was implemented
- Current release status
- Overall readiness

## B. Feature implementation matrix

For each feature:

- Feature name
- Implementation status
- Verification status
- Known limitations

## C. Architecture summary

- Frontend architecture
- Backend architecture
- Rendering architecture
- Kinematics architecture
- Data architecture

## D. Test results

- Unit tests
- Integration tests
- End-to-end tests
- Type checking
- Linting
- Production build

Include actual pass, fail and skipped counts.

## E. Security review

- Authentication
- Authorization
- Storage security
- File validation
- Secret handling
- Proprietary code isolation

## F. Performance review

- Bundle sizes
- Rendering observations
- Tested model complexity
- Optimization decisions

## G. Owner setup requirements

- Supabase configuration
- Initial administrator provisioning
- CAD asset preparation
- Domain configuration
- Netlify deployment

## H. Release artifacts

- ZIP archive path
- Archive size
- SHA-256 checksum
- Documentation locations

## I. Known limitations

List every meaningful unresolved limitation.

## J. Next steps

Provide a prioritized continuation plan.

---

# 49. LONG-TERM EXTENSIBILITY

Design the application to accommodate future capabilities without requiring a complete rewrite.

Potential future features:

- Additional CAD software integrations
- Automated portfolio asset export from SIRTRUX CAD Agents
- Advanced mechanical constraint solving
- Engineering drawing annotation
- Parametric model demonstrations
- Model revision comparison
- Engineering bill of materials
- Assembly instruction sequences
- Interactive manufacturing documentation
- Advanced section analysis
- Collaborative engineering review
- Private client project workspaces
- Engineering asset versioning
- Product licensing
- Commercial SIRTRUX services

Do not implement these future capabilities prematurely.

Maintain clean extension points.

---

# 50. FINAL EXECUTION DIRECTIVE

Begin implementation immediately.

First inspect the current workspace and establish the project architecture.

Create the master specification and persistent agent instructions.

Then implement the application through the defined phases.

Prioritize genuine functionality, engineering accuracy, professional visual design, security and maintainability.

Do not produce only a plan.

Do not produce only a landing page.

Do not produce only screenshots.

Do not produce a generic dashboard.

Do not fabricate engineering results.

Do not expose proprietary SIRTRUX CAD Agents source code.

Use development fixtures until genuine owner-supplied CAD assets become available.

Continue authorized implementation autonomously, verify each phase, document limitations and produce a validated release archive.

The intended result is a professional engineering portfolio platform capable of showcasing genuine mechanical engineering projects, interactive assemblies, technical drawings, mechanical kinematics and AI-assisted CAD automation.

**PROJECT: SIRTRUX ENGINEERING PORTFOLIO**

**TARGET RELEASE: V1.0.0**

**MISSION: ENGINEERING BEYOND CONVENTIONAL DESIGN.**

BEGIN PHASE 0 AND PROCEED WITH IMPLEMENTATION.
