# Changelog

All notable changes to ONEXUS are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and ONEXUS adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The canonical version
lives in `VERSION`; a release tag must match it (see `docs/RELEASING.md`).

## [Unreleased]

### Fixed
- **Shared sample links on a slow connection:** the sample loader could finish before
  the story chooser was ready, so `?sample=` links loaded the graph but never opened
  the chooser. A linked sample now waits until all deferred scripts have run.

### Added
- **Window link** (`src/plugins/onexus-window-link.plugin.js`): an app that opens
  ONEXUS in a window (Object-Centric Drawing) can send a graph and selections and
  receive node taps. It reuses the Revit-host messages (`onexus-graph`,
  `highlight-nodes`, `select-node`) over browser-window messaging: no server, no
  network request, no CSP change. Only the opener is heard, only from origins in
  `ONEXUS_ENTERPRISE.windowLink`, and replies go to that exact origin. A linked
  window (`?link=…`) skips the demo graph and the first-run tour.

### Changed
- **Faster load:** all app/library `<script>` tags are now `defer`red so they
  download in parallel and no longer block HTML parsing or first paint. The
  toolbar/canvas chrome appears in ~⅓s instead of staying blank until every
  module has executed; time-to-interactive dropped roughly 2–3× in local
  profiling. No load-order change (deferred scripts still execute in document
  order; there are no inline scripts to desync). `docs/DEPLOYMENT.md` documents
  the complementary hosting-layer levers (HTTP/2, compression, cache headers).

### Added
- Revit add-in **3D Rooms** command beside Room Graph. It calculates genuine
  architectural Room solids with `SpatialElementGeometryCalculator`, exports a
  versioned `cdi-room-geometry-v1` companion JSON with stable Revit identities,
  and reports unplaced, unenclosed, and failed Rooms without modifying the model.
- Revit add-in **CDI Rooms** command. Model Derivative's 3D translation can
  never carry Room elements (no 3D solid to tessellate), so this reads Room
  identity, level, and whatever real parameters the user actually filled in
  (Room Use, Department, Occupant Load, Fire Compartment, Wet Room, finishes,
  Area — whichever exist) straight through the Revit API and writes them as
  `cdi-revit-onexus-export-v1`, the geometry-light contract CDI's
  `convert_revit_onexus_snapshot.py` → `merge_onexus_rooms.py` pipeline already
  consumes for Door/Wall/Window. Read-only; separate from both Room Graph and
  3D Rooms.
- Node-label position toggle ("Labels inside nodes", in the legend controls and
  the mobile menu): labels are centered inside the node by default (the original
  look) with an option to move them below the node. Persisted in
  `localStorage["onexus.nodeLabelPos"]`.

### Changed
- The flagship **story chooser now auto-opens only on a visitor's first flagship
  load** (onboarding), instead of every visit. Remembered via
  `localStorage["onexus.storyChooser.seen"]`; the persistent "Stories" button
  still reopens it on demand, and direct `?scenario=…` links are unaffected.

## [1.0.0] - 2026-07-22

First release governed by the formal versioning, security, and release contract.
The application was already feature-complete ("shipped-v1"); this release makes
it **reviewable and deployable inside an enterprise** without changing its
serverless, no-build nature.

### Added
- Apache-2.0 `LICENSE`, `NOTICE`, and a complete `THIRD-PARTY-NOTICES.md`
  inventory (versions + licenses) for every bundled, optional-runtime,
  development, and companion-service dependency.
- Reviewer/operator package: `SECURITY.md` (supported versions, private
  vulnerability reporting, trust boundary, known limitations), `PRIVACY.md`
  (data map + full egress table), and `docs/DEPLOYMENT.md` (topology, HTTP
  headers, feature policy, backup/rollback, incident response, offboarding).
- Deployment-owned feature policy `src/config/onexus-enterprise.config.js` with a
  fail-closed AI kill switch (`ai.enabled`) that is independent of whether a user
  key is present.
- Enforced `Content-Security-Policy` (`<meta>`) and `Referrer-Policy` in
  `index.html`.
- Network-egress regression test (`tests/onexus-egress.spec.js`) proving a
  default page load makes zero third-party requests, libraries/fonts are
  same-origin, and a CSP is present.
- Release provenance: `VERSION`, this `CHANGELOG.md`, `docs/RELEASING.md`, and a
  tag-triggered release workflow that validates version/changelog/ancestry,
  reruns lint + smoke, emits a SHA-256 checksum, and publishes an immutable
  archive.
- A "Enterprise & security review" front door in `README.md`.

### Changed
- **Self-hosted all runtime third-party assets** (removed every runtime CDN):
  Cytoscape 3.23.0, cytoscape-navigator 2.0.2, cytoscape-svg 0.4.0, and the
  web-ifc 0.0.44 engine (JS glue + matching WASM) are now vendored under
  `src/vendor/`; Archivo / IBM Plex Sans / IBM Plex Mono are self-hosted WOFF2
  under `assets/fonts/` (Google Fonts `<link>` removed).
- The optional AI plugin now calls the Anthropic Messages HTTP API **directly**
  (browser-access header) instead of importing the SDK from `esm.sh` — one fewer
  CDN supply-chain path; the only possible AI destination is the configured
  Anthropic endpoint, and it is deployment-gated.
- **Replaced the GPL-3.0 SVG exporter** (`cytoscape-svg`) with the MIT
  `canvas2svg` engine plus ONEXUS's own Apache-2.0 `cy.svg()` glue
  (`src/helpers/onexus-cy-svg.js`), so the whole distribution is
  Apache-2.0-compatible with no remaining copyleft component.
- README license corrected from a broken MIT claim (no file existed) to
  Apache-2.0; removed a dead banner-image reference and a stale license section.

### Security
- A default page load now contacts **no third-party host**. The only optional
  egress is the local MCP bridge (`ws://localhost:8765`) and, when enabled and
  used with a user's own key, `https://api.anthropic.com` — both documented and
  regression-tested.

### Notes
- All bundled runtime components are under permissive licenses; there is no
  remaining copyleft dependency (see `THIRD-PARTY-NOTICES.md`).
- The `onexus-backend/` service remains **no-auth by design** (local/trusted
  network only).

[Unreleased]: https://github.com/onuresen/onexus/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/onuresen/onexus/releases/tag/v1.0.0
