# Technology stack

<!-- docs-graph -->
```json
{
  "id": "TECHNOLOGY-STACK",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Use Astro/Starlight for static content and shell, React islands only for meaningful client interactions, strict TypeScript, native HTML/CSS and shared semantic tokens. Use Supabase PostgreSQL/Auth/Data API for Account, Dexie IndexedDB for Guest, Zustand for shared application state, pdfmake for PDF, Sonner for notifications and the existing Lucide icons. TanStack Query is available in the manifest; use only where the actual data architecture needs it. Do not introduce a duplicate store or library.
Node 24 and pnpm follow the repository configuration; exact dependency versions are in [package.json](../../../website/package.json), lockfile and CI. Use frozen installs, compatible dependencies and existing tooling. Remove unused dependencies only after source/build/test audit in an authorized code task. New dependencies require PO approval. Keep DEV/PROD runtime identical at the same revision and isolate configuration and data. Prefer static rendering, lazy-load feature code/resources, avoid unnecessary hydration, large initial payloads, layout shift and redundant requests.
