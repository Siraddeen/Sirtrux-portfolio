# Architecture

Vite serves a React Router application. Public routes read Zod-validated projects through a TanStack Query repository. Local mode reads curated fixtures and remote mode uses anonymous Supabase access under RLS. An authenticated editor uses the same public client and storage policies.

The workspace isolates Three.js scene construction and transformation math from React controls. Models use millimetres within fixture scenes. Approved GLB exports use glTF metres and are inspected at their declared scale. Local files remain in browser memory. Native CAD conversion is offline.

The design uses graphite and drawing-paper themes, cyan accents, Inter, and IBM Plex Mono for technical readouts. Phase gates and test coverage are tracked in IMPLEMENTATION_STATUS.md.
