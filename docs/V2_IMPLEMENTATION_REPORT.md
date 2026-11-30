# SIRTRUX Engineering Platform V2.0.0

Release classification: local release candidate. The release incorporates V1 via the recovery branch documented in [V1_BASELINE_AUDIT.md](V1_BASELINE_AUDIT.md).

| Phase | Status | Evidence and outstanding work |
| --- | --- | --- |
| 0 · Audit and recovery | PASS | V1 lint, types, 10 unit tests, 10 browser tests, and production build passed. The V1 branch records the prior app and release tooling. |
| 1 · App separation | PASS | Public root and standalone Studio have separate entry points, package locks, environment examples, Vite and Netlify config. Studio's administrative code lives outside the public application graph. Both apps consume identical versioned contract archives. |
| 2 · Auth and database | PARTIAL | Editor RPC, protected routes, recovery and session handling, additive migrations, transactional publication, RLS and private visualizations. Isolated PostgreSQL authorization tests passed with Supabase schema stand-ins. Hosted Auth, MFA and Storage API smoke tests remain open. |
| 3 · Studio | PARTIAL | Structured authoring, project counts, create/edit/duplicate, asset replacements by immutable key, save, preview, publish, unpublish, archive, restore, and publication audit rows. An audit browser, asset catalog and deletion lifecycle, richer drawing and video management, site settings, and benchmark editing remain open. |
| 4 · Public content | PARTIAL | Published projects and Lab visibility are data-driven. Public asset URLs are signed from the live projection. The V1 site copy and benchmark display remain in place. |
| 5 · Design | PARTIAL | Studio has an independent responsive industrial interface. The public UI retains the V1 industrial design and the procedural piston rings use annular geometry. The broader premium public redesign and visual acceptance are open. |
| 6 · Viewer | PARTIAL | V1 camera, rendering modes, assemblies, measurement, clipping and local import remain. Multi-viewport, calibrated source scale, and metadata-driven explosion remain open. |
| 7 · Kinematics | PARTIAL | Imported GLB joint positions bind by glTF node index and optional parent index. The Studio form configures fixed, revolute, and prismatic joints with parent-local axes, pivots and limits. Playback is periodic. V1 keeps the analytical fixture slider-crank. Imported slider-crank relationships, linked motion editor, and full interactive Studio motion preview remain open. |
| 8 · CAD | BLOCKED | Shared browser-compatible asset validation and the V1 package validator are available. Genuine CAD files, web exports and geometry verification are owner inputs. |
| 9 · Verification and release | PARTIAL | Independent builds, regression tests, isolated PostgreSQL checks, dependency audits and release scripts. Live infrastructure, production staging, full accessibility and representative CAD performance benchmarks remain open. |

## Architecture

The existing repository root is the public app. The nested `sirtrux-studio/` is an independent application export with its own lockfile and local dependency tarball. One version of the shared contract package is generated from `shared/contracts` by `scripts/pack-contracts.mjs`; each application keeps a byte-identical vendor copy. Existing public viewers and fixtures stay in the Portfolio. Authoritative migrations remain in `supabase/migrations`.

V1 Project records remain the published projection. V2 draft content, version and archival state live in `studio_project_drafts`. The editor RPC checks membership, takes a project lock, rejects stale versions, validates required metadata and asset references, and records publication changes before the transaction commits. Immutable staged uploads are accessible to editors, and anonymous users can obtain new signed reads only while an asset is associated with a published project. Previously issued links are valid until their signed TTL expires. Browser-rendered source bytes can be retained by visitors.

The loopback-only Vite demo uses a separate dev data directory and a fixed demonstration header. It provides an API simulation for projects and local assets and is excluded from production web hosting. It is for fixture data. Use Supabase for actual private access and keep native CAD offline.

## Owner setup and migration

1. Back up the test database and apply the V1 migration only where it is missing, then apply the V2 Studio migration. V2 revokes browser writes directly to projects. Upgrade any V1 editor clients before applying it. Public V1 records remain available.
2. Create the owner account, provision `public.portfolio_editors`, disable public registrations and allow-list the Studio recovery redirect URL. Live MFA policy and login enforcement still require implementation and verification before a hardened production release.
3. Set the public project URL and publishable key separately in the Portfolio and Studio deployment configurations. Keep private and service keys outside frontend configuration.
4. Verify Auth, the staged-to-published asset policies and signed URL expiration with a dedicated test Supabase instance. Configure the distinct site domains after owner approval. Apply the existing Netlify configs at each app root.
5. Stage approved visualization models only. Verify source dimensions, assembly references, pivots and engineering provenance. Approve text, documents and publishable results before publication.

V2 and V1 use the same public projection. To roll back the frontend, retain the V2 migration and run V1's public app from the recovery branch. The V1 editor is incompatible with V2's revoked writes, and V1 cannot resolve V2 managed asset references. A database rollback requires an approved migration plan and an export of V2 draft and audit data before any schema removal.


## Verification results

- Unit tests: 12 passed, including limit clamping, invalid node binding and repeated imported motion resets.
- Chrome browser tests: 11 passed, including the local owner workflow, draft isolation, asset staging, public model loading, revision updates and post-unpublish revocation. Studio's editor was also checked at desktop and 390 px viewport widths.
- PostgreSQL: the V1 policy assertions and V2 editor, anonymous visibility, asset authorization and revision-transaction assertions passed with Supabase schema stand-ins.
- Strict TypeScript, ESLint and production builds passed for both applications. Both dependency audits reported zero vulnerabilities. The public production assets were scanned for Studio mutation code, login text, demo headers and privileged key markers.
- Production output: the lazy Portfolio workspace bundle is 984 kB raw and 266 kB gzip. Studio's main bundle is about 490 kB raw and 150 kB gzip. Vite reports a workspace chunk-size warning. Large CAD frame-time and memory profiling remain open.

No deployment was made. Hosted tests, including remote password recovery, signed URL issuance and expiration, and hosted upload limits, remain unverified.
