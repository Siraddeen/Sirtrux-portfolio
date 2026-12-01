# SIRTRUX Engineering Platform V2.3.0
## Industrial Design & Visualization Edition — Master Implementation Specification

### 1. Mission

Transform the existing SIRTRUX Engineering Platform V2.2.1 into a visually distinctive, premium, professional engineering technology platform.

This release is primarily a design, visualization, rendering and user-experience transformation.

It is not another backend expansion, CAD conversion automation project, or incremental styling update.

Previous versions established a capable technical foundation. However, the public interface still resembles the original V1 portfolio, and its mechanical visualization does not yet meet the intended industrial presentation standard.

V2.3 must deliver a visibly different experience.

The platform should communicate:

- Mechanical engineering.
- Precision design.
- Intelligent CAD automation.
- Industrial technology.
- Technical credibility.
- Professional craftsmanship.

The desired experience is inspired by professional engineering visualization products, industrial technology websites, Siemens NX, Autodesk Fusion, Shapr3D and KeyShot.

Do not reproduce proprietary interfaces, branding or copyrighted assets.

Develop an original SIRTRUX visual identity.

---

### 2. Existing architecture and preservation requirements

The existing workspace is:

`R:\projects\SirTrux\1`

The public Portfolio remains at the workspace root.

The independently deployable private authoring application remains under:

`sirtrux-studio/`

Preserve the existing architecture:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Three.js.
- React Three Fiber.
- Existing routing.
- Existing state management.
- Supabase.
- Shared versioned contracts.
- Existing publication and authorization architecture.
- Independent Portfolio and Studio deployments.

Preserve all existing working capabilities, including:

- Project creation and editing.
- Image-only projects.
- Manual GLB and self-contained glTF uploads.
- Cover images and screenshot galleries.
- PDF documentation.
- Engineering Lab publishing.
- Benchmark authoring.
- Video management.
- Website content management.
- Asset approval and private inspection.
- Draft, preview, publish and unpublish.
- Archive and restore.
- Assembly hierarchy.
- Component selection and isolation.
- Exploded views.
- Kinematic playback.
- Measurement.
- Section clipping.
- Single, dual and four-view layouts.
- Existing local development workflows.

Do not rewrite working systems without a demonstrated requirement.

Do not delete existing owner data.

Do not reset the local database.

Do not remove previous release archives.

Do not perform hosted database migrations or deploy to production without explicit owner authorization.

---

### 3. Explicitly excluded scope

Do not expand CAD conversion automation.

The owner has approved the following manual workflow:

1. Design components and assemblies in AutoCAD or CATIA, with AI-assisted drafting where appropriate.
2. Export CATIA geometry to STEP/STP.
3. Open the STEP file in FreeCAD.
4. Export the visualization as GLB/glTF.
5. Upload the visualization manually through SIRTRUX Studio.
6. Review and publish it to Portfolio.

This workflow is sufficient.

Do not implement:

- Automatic CATIA-to-STEP conversion.
- Automatic STEP-to-GLB conversion pipelines.
- FreeCAD orchestration.
- Automated CAD publishing.
- Background CAD processing infrastructure.
- New conversion microservices.
- n8n-style automation workflows.
- Native CATIA or DWG browser parsing.
- Unnecessary AI integrations.

Existing legacy conversion utilities may remain available in a collapsed advanced section, but must not dominate the primary workflow.

The primary purpose of CAD automation remains generating engineering geometry in AutoCAD and CATIA from instructions, dimensions and reference images.

Portfolio publishing is intentionally owner-controlled.

---

### 4. Mandatory visual reference inspection

Inspect the images provided in the conversation and the following directory, if available:

`design-references/v2.3/`

Reference categories:

- 01-homepage
- 02-rendering
- 03-workbench
- 04-projects
- 05-engineering-lab
- 06-studio

For each category, document:

- Composition.
- Typography.
- Spacing.
- Color relationships.
- Lighting.
- Material appearance.
- Information density.
- Interaction hierarchy.
- Relevant design principles.

Do not merely list the reference images.

Explain how their design principles will be translated into SIRTRUX.

Do not use external reference photographs or screenshots as substitutes for actual engineering project assets.

If reference files are unavailable or cannot be inspected, report that limitation explicitly.

---

### 5. Phase 0 — Baseline and recovery

Before implementation:

- Inspect AGENTS.md and existing project documentation.
- Review the V2.2.1 implementation and regression reports.
- Inspect both application roots.
- Inspect current dependencies and lockfiles.
- Check existing Git status.
- Preserve unrelated owner changes.
- Create a recovery branch for V2.2.1.
- Install missing dependencies using the existing lockfiles.
- Verify both applications start.
- Verify the Studio proxy and local publishing workflow.
- Run the existing regression suite.

Capture baseline screenshots of:

- Homepage.
- Projects.
- Project details.
- Engineering Lab.
- Technology.
- Benchmarks.
- Workbench.
- Exploded assembly.
- Four-view workbench.
- Studio dashboard.
- Studio project editor.
- Studio asset library.
- Mobile layouts.

Store baseline evidence under:

`release/evidence/v2.3/before/`

Do not claim a baseline test passed if it was not executed.

---

### 6. Phase 1 — Visual direction and owner approval

Create three original visual directions:

A. Precision Industrial
B. Advanced Engineering Research
C. Cinematic Mechanical Technology

Each direction must demonstrate:

- Homepage composition.
- Typography.
- Color system.
- Engineering project presentation.
- Model visualization style.
- Workbench interface direction.

Produce actual browser-rendered HTML/CSS concept pages or isolated development previews.

Do not deliver only written descriptions.

Use genuine approved project assets where available. Otherwise, clearly identify development fixtures.

Document the proposed direction in:

`docs/V2.3_DESIGN_DIRECTION.md`

Recommend one direction and explain the tradeoffs.

**Mandatory approval gate:** stop after producing the concepts and visual evidence. Request owner selection before applying the complete redesign.

Do not silently choose a direction and proceed through the entire implementation.

---

### 7. Phase 2 — Original SIRTRUX design system

After owner approval, establish a consistent design system.

Use a restrained industrial color palette, with graphite and neutral surfaces, controlled technical accents, high-contrast typography and subtle depth.

Avoid making every panel the same shade of navy blue.

Establish tokens for:

- Background surfaces.
- Elevated surfaces.
- Borders.
- Primary and secondary text.
- Technical accents.
- Selection states.
- Warning and error states.
- Typography.
- Spacing.
- Control sizes.
- Panel geometry.
- Motion duration.
- Responsive breakpoints.

Typography must distinguish:

- Editorial display headings.
- Engineering information.
- Body content.
- Technical metadata.
- Numerical measurements.
- Workspace controls.

Avoid:

- Excessive gradients.
- Excessive rounded cards.
- Decorative neon effects.
- Generic SaaS dashboard styling.
- Unnecessary glassmorphism.
- Large collections of identical rectangular cards.
- Excessive animations.
- Fake technical data.
- Unlicensed fonts and assets.

Preserve the existing light and dark theme functionality where applicable.

Document the system in:

`docs/V2.3_DESIGN_SYSTEM.md`

---

### 8. Phase 3 — Public homepage redesign

Rebuild the homepage presentation while preserving managed CMS content.

The homepage should immediately communicate engineering technology and precision.

Required sections:

1. Premium navigation.
2. Cinematic mechanical hero.
3. Clear engineering platform positioning.
4. Featured genuine engineering projects.
5. CAD automation technology.
6. Interactive engineering visualization.
7. Engineering Lab highlights.
8. Recorded performance evidence where available.
9. Professional contact and footer.

The hero should use a dominant mechanical visualization, meaningful typography and controlled whitespace.

Avoid the existing generic heading-plus-card-grid composition.

Use a high-quality static render or optimized interactive model where appropriate.

Do not load multiple expensive WebGL scenes simultaneously on the homepage.

Provide a static fallback when WebGL is unavailable.

Respect reduced-motion preferences.

Use actual approved content rather than invented company achievements.

---

### 9. Phase 4 — Engineering project gallery

Transform the existing project catalog into an editorial engineering showcase.

Prioritize genuine owner-created CAD projects.

Support distinct presentation categories:

- Genuine engineering projects.
- Engineering experiments.
- Interactive demonstrations.

Existing procedural models must remain accessible, but should not visually dominate genuine work.

Retain explicit provenance labels.

The gallery should support:

- Large featured projects.
- Varied editorial compositions.
- Compact project cards.
- High-quality model imagery.
- Meaningful engineering metadata.
- Software identification.
- Existing search and filtering.
- Existing deep links.
- Existing grid and list functionality where useful.

Do not fabricate project completion status, dimensions or validation results.

Retain existing CMS publication behavior.

Image-only projects must continue to work.

---

### 10. Phase 5 — Engineering project case studies

Redesign individual project pages as professional engineering presentations.

Support existing available content in a clear hierarchy:

- Project title.
- Cover render.
- Engineering summary.
- Software and provenance.
- Model visualization.
- Design objectives.
- Technical specifications.
- Engineering drawings.
- Development screenshots.
- Assembly structure.
- Technical documentation.
- Demonstration video.
- Recorded validation evidence.
- Related projects.

Provide a clear action to enter the engineering workbench.

Use existing structured content where possible.

Do not require a database redesign simply to improve presentation.

Optional sections should disappear gracefully when content is unavailable.

Do not display meaningless empty specification tables.

Never infer engineering dimensions from screenshots.

---

### 11. Phase 6 — Rendering engine transformation

This is a central V2.3 requirement.

Improve actual model rendering rather than merely assigning new colors.

Inspect the current Three.js scene configuration and material handling.

Implement a coherent physically based rendering pipeline appropriate to the installed Three.js version.

Evaluate and implement where suitable:

- Environment lighting.
- Image-based reflections.
- PMREM environment processing.
- Physically based materials.
- Appropriate tone mapping.
- Correct color-space handling.
- Balanced exposure.
- Directional and area-style lighting where practical.
- Soft shadows.
- Contact shadows.
- Ambient occlusion where performance permits.
- Controlled background contrast.
- Improved camera composition.
- Appropriate anti-aliasing.

Use locally hosted, properly licensed environment assets.

Record asset attribution and license information.

Provide visualization presets such as:

- Original.
- Brushed steel.
- Polished steel.
- Aluminium.
- Cast iron.
- Brass.
- Titanium.
- Anodized aluminium.
- Matte polymer.
- Technical clay.

These are visual appearance presets, not verified engineering material assignments.

Preserve original imported materials.

Do not destructively modify source geometry.

Do not apply artificial smoothing that damages hard engineering edges.

Ensure temporary appearance changes can be reset.

Evaluate model scale, normals, winding, transparency and lighting compatibility.

Do not claim that improved lighting verifies engineering geometry.

---

### 12. Phase 7 — Presentation and inspection modes

Create two complementary visualization experiences.

#### Presentation mode

Designed for visitors, recruiters and engineering project showcases.

Characteristics:

- Large model viewport.
- Minimal interface.
- Studio-style lighting.
- Clean background.
- Floor grid hidden by default.
- Controlled camera composition.
- Premium material appearance.
- Optional restrained rotation.
- Fullscreen presentation.
- Reduced-motion support.

#### Engineering inspection mode

Designed for technical examination.

Characteristics:

- Assembly tree.
- Component selection.
- Isolation and visibility.
- Measurements.
- Section clipping.
- Orthographic views.
- Exploded views.
- Mechanism playback.
- Technical properties.
- Optional grid and axes.

Reuse the existing rendering and assembly architecture.

Do not introduce unnecessary duplicate WebGL canvases.

Preserve state when switching between modes where technically appropriate.

---

### 13. Phase 8 — Professional workbench redesign

Redesign the existing workspace into a coherent engineering inspection environment.

The model must remain the primary visual focus.

Implement:

- Compact engineering toolbar.
- Consistent iconography.
- Accessible tooltips.
- Clear active tool states.
- Grouped related controls.
- Collapsible assembly panel.
- Collapsible properties inspector.
- Improved assembly tree hierarchy.
- Improved component selection feedback.
- Organized view controls.
- Organized render controls.
- Organized appearance controls.
- Compact motion and explosion controls.
- Clear measurement results.
- Responsive panel behavior.
- Immersive workspace mode.

Retain the existing one-, two- and four-view functionality.

Clearly identify secondary read-only viewports.

Avoid misleading controls suggesting unsupported functionality.

Improve grid appearance and provide a grid-free presentation environment.

Ensure the model fits correctly after camera reset and viewport layout changes.

Avoid clipping exploded assemblies unintentionally.

The workbench must not resemble a long row of unrelated HTML buttons.

---

### 14. Phase 9 — Engineering Lab redesign

Give Engineering Lab a distinct research-oriented identity.

Present:

- AI-assisted CAD experiments.
- Mechanical design challenges.
- Automation execution reports.
- Before-and-after comparisons.
- Engineering screenshots.
- Technical findings.
- Failure analysis.
- Recorded validation results.
- Related genuine engineering projects.

Retain independent Lab entries and existing Studio publishing.

Support meaningful empty states.

Distinguish experiments from completed engineering projects.

Do not present procedural demonstrations as verified engineering achievements.

---

### 15. Phase 10 — Technology and benchmarks

Redesign the Technology page to explain the existing engineering workflow.

Present the relationship between:

- Engineering requirements.
- AI-assisted CAD agents.
- AutoCAD.
- CATIA.
- Owner-reviewed geometry.
- Manual visualization export.
- SIRTRUX Studio.
- Public Portfolio.

Explain the workflow accurately.

Do not imply that the entire process is automated.

Improve benchmark presentation using existing recorded data.

Where valid data exists, display:

- Execution duration.
- Successful operations.
- Failed operations.
- Blocked operations.
- Skipped operations.
- Other recorded outcomes.
- Success rates.
- Comparable manual and automated durations.
- Source evidence.

Unknown values must remain unknown.

Do not generate fictional benchmark charts.

When recorded evidence is unavailable, show a professional empty state.

---

### 16. Phase 11 — Studio experience refinement

Preserve Studio as an independent private authoring application.

Do not rebuild its backend.

Improve:

- Navigation hierarchy.
- Dashboard composition.
- Project management tables.
- Asset thumbnails.
- Upload controls.
- Project editor organization.
- Preview experience.
- Publication status indicators.
- Form feedback.
- Responsive behavior.

Make manual GLB/glTF upload the primary 3D asset workflow.

Keep screenshot and image-only publishing prominent.

Maintain private asset inspection.

Keep legacy conversion tooling secondary and collapsed.

The owner must be able to manage public content without editing frontend source code.

Preserve existing authentication, authorization and publication protections.

Do not weaken RLS or expose private assets for visual convenience.

---

### 17. Phase 12 — Genuine CAD acceptance

If approved genuine CAD visualization assets are available, use them for acceptance testing.

Preferred candidates:

- CATIA knuckle joint assembly.
- Piston or slider-crank assembly.
- AutoCAD mechanical flange.
- Other owner-approved mechanical designs.

Verify:

- Successful manual upload.
- Correct model loading.
- Source orientation.
- Scale consistency.
- Component visibility.
- Material rendering.
- Camera fit.
- Assembly hierarchy where preserved.
- Screenshot gallery presentation.
- Private preview.
- Publication.
- Public visualization.
- Unpublication.

Do not modify or replace genuine engineering geometry to make screenshots more attractive.

Do not claim source dimensional accuracy without independent reference dimensions.

If genuine assets are unavailable, use fixtures and explicitly mark genuine CAD acceptance as pending.

---

### 18. Phase 13 — Performance and accessibility

Maintain practical performance on ordinary desktop hardware.

Avoid unnecessary dependencies and expensive effects.

Evaluate:

- Initial page loading.
- Lazy viewer loading.
- Bundle sizes.
- Texture memory.
- WebGL resource disposal.
- Render-loop activity.
- Frame times.
- Model triangle counts.
- Multi-viewport performance.
- Mobile responsiveness.
- Context-loss handling.

Use demand rendering where appropriate.

Provide quality fallbacks for expensive visualization effects.

Measure representative models when available.

Do not present bundle size as a substitute for rendering performance.

Verify:

- Keyboard navigation.
- Focus visibility.
- Accessible control names.
- Color contrast.
- Reduced-motion behavior.
- Mobile layouts.
- No unintended horizontal overflow.
- Meaningful loading and error states.

---

### 19. Mandatory visual acceptance protocol

A passing production build does not establish premium visual quality.

A passing browser test does not establish premium visual quality.

New material colors alone do not establish premium visual quality.

For each redesigned page, produce comparable before-and-after screenshots.

Use consistent viewport dimensions and comparable model poses.

Required desktop evidence:

- Homepage.
- Project gallery.
- Genuine project case study, if available.
- Presentation mode.
- Engineering workbench.
- Metallic rendering.
- Exploded assembly.
- Four-view layout.
- Engineering Lab.
- Technology.
- Benchmarks.
- Studio dashboard.
- Studio editor.
- Studio asset library.

Required mobile evidence:

- Homepage.
- Projects.
- Project details.
- Workbench.
- Studio editor.

Use at least one desktop viewport around 1440 × 960 and a mobile viewport around 390 × 844.

Capture additional evidence at 1920 × 1080 where useful.

Store evidence under:

`release/evidence/v2.3/after/`

Create:

`docs/V2.3_VISUAL_ACCEPTANCE.md`

Explain specific visible changes for each comparison.

If the redesign still substantially resembles V2.2.1, do not classify the visual transformation as complete.

Request owner visual approval.

---

### 20. Regression and security requirements

Run inherited tests and new acceptance tests.

Verify both applications independently.

Cover:

- Existing project browsing.
- Search and filtering.
- Existing routes.
- Manual GLB upload.
- Image-only publishing.
- Draft isolation.
- Asset approval.
- Publication.
- Unpublication.
- Lab publishing.
- Benchmark management.
- Website content management.
- Video and document presentation.
- Model loading.
- Assembly selection.
- Explosion.
- Motion.
- Measurements.
- Section clipping.
- Viewport switching.
- Material reset.
- Presentation and inspection mode switching.

Preserve local development authorization isolation.

Ensure development-only authentication mechanisms remain absent from production builds.

Do not expose privileged credentials.

Do not weaken production security to make tests pass.

Hosted Supabase verification remains a separate release gate unless an authorized test environment is supplied.

---

### 21. Release deliverables

Produce:

- Updated Portfolio.
- Updated Studio.
- Updated version metadata.
- Recovery branch.
- Design direction document.
- Design system documentation.
- Baseline audit.
- Visual acceptance report.
- Regression report.
- Implementation report.
- Updated changelog.
- Release archive.
- SHA-256 checksum.
- Before-and-after visual evidence.

Use release archive name:

`SIRTRUX_Engineering_Platform_V2.3.0.zip`

Exclude:

- node_modules.
- Raw local PostgreSQL data.
- Private credentials.
- Real environment secrets.
- Unapproved native CAD files.
- Unpublished owner assets.
- Unnecessary historical release archives.

Verify the exact release archive by clean extraction and independent builds of both applications.

---

### 22. Final reporting

Classify every major requirement as:

- PASS.
- PARTIAL.
- BLOCKED.
- NOT IMPLEMENTED.

Provide evidence for every PASS.

Distinguish:

- Automated functional verification.
- Visual evidence.
- Genuine CAD verification.
- Owner visual approval.
- Hosted infrastructure verification.

Report any unresolved limitations, skipped work or deviations.

Do not claim production readiness while hosted acceptance remains open.

Do not claim owner approval before receiving it.

---

### 23. Execution order and stopping conditions

Execute Phase 0 and Phase 1 first.

Produce the baseline, visual concepts and design recommendation.

Stop for owner selection.

After the owner approves a direction, implement the public redesign and rendering improvements.

Produce interim browser screenshots for review before continuing to the remaining interface refinements.

After owner feedback, complete Studio refinement, regression testing and packaging.

Final release classification must remain a local release candidate until the appropriate acceptance gates are satisfied.

### Final instruction

SIRTRUX V2.3.0 must be a visible transformation, not merely another successful technical implementation.

Prioritize engineering credibility, original industrial design, high-quality mechanical visualization and professional presentation.

Preserve the capabilities we have already built.

Do not expand unnecessary automation.

Make the platform look and feel like a serious engineering technology product.

Begin with baseline inspection and visual concepts. Do not proceed beyond the first mandatory visual approval gate without owner authorization.
