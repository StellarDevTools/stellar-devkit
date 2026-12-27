# Changelog

## [Unreleased]

### Added
- Web: visual redesign with a dark-first theme, an interactive 3D hero (three.js, loaded lazily and skipped when WebGL is unavailable), a looping terminal demo, scroll-reveal and staggered entrances, pointer-tracking 3D tilt cards, page transitions and an animated navigation indicator. All motion honors `prefers-reduced-motion`.
- Web: mobile and tablet polish. Inputs use 16px text on phones (prevents iOS zoom on focus), buttons and chips have 44px touch targets, the hero and stats are compact on small screens, the tablet headline fits in three lines, and the 3D scene stops rendering while off-screen.
- Web: shared header with navigation and a light/dark theme toggle, skip link, and a shared component set (`apps/web/src/components`) used by every tool page.
- Web: "Try an example" buttons, inline input validation with accessible error messages, copy buttons, decoded event topics and values, and "Load more" pagination in the Event Viewer.
- Web: mainnet option on the Contract, Transaction, Event and RPC Health tools when an RPC URL is supplied.
- Web: component and validation tests (25 tests), and CLI command tests for `explain`, `xdr decode` and `contract`.
- Web: Simulation page (dry run a contract call and see return value, fees, resources and events), favicon and social metadata.
- Core: Contract Inspector detects Stellar Asset Contracts (`executable: "stellar_asset"`).
- Docs: screenshots, runnable example output and a rewritten README; current dependency audit.
- CI: fails on critical dependency advisories.

- Core: deterministic Account Inspector tests (mapping, 404, upstream failure, custom URL). Custom Horizon URLs are now validated like RPC URLs.

### Changed
- Home page copy now describes what the tool does instead of internal phase status.
- Project Doctor on the tools page is shown as CLI only and no longer links to a missing page.
- Dependencies: Next.js to 15.5.31, `next-themes` to 0.4, and `pnpm.overrides` for patched transitive packages. `pnpm audit` went from 71 advisories (3 critical) to 16 (0 critical). Details in `docs/DEPENDENCY_AUDIT.md`.

### Fixed
- Contract Inspector failed with "Cannot destructure property 'length'" on Stellar Asset Contracts because it tried to fetch WASM that does not exist.
- Re-enabled the RPC health tests that were skipped. The mock now uses a constructible class, which Vitest 5 requires.
- The Event Viewer page showed raw base64 topics instead of decoded values.

### Versions
- CLI and the stellar package are now 0.1.0, matching core and diagnostics. The CLI's --version reads the exported version instead of a hard-coded string.

### Removed
- Unused placeholder `packages/ui`. Shared components live in the web app.
- Historical phase reports, planning documents and issue-draft files under `docs/`. They remain in Git history.
## [0.1.0] - 2026-10-07

### Added
- Read-only Soroban invocation simulation in core, CLI and MCP
- Shared RPC validation, safe error context and expanded error mappings
- Doctor now uses TOML parsing, contract layout diagnostics and optional bounded tool probes
- Behavioral tests for simulation, inspectors, Doctor, error mappings, MCP and Action
- Dependency audit triage document (docs/DEPENDENCY_AUDIT.md)
- Wave-ready contributor issues (docs/WAVE_ISSUES.md)
- "Why Stellar DevKit?" section in README
- packages/ui marked as planned with clear documentation

### Fixed
- WASM hashing, parsed event values/cursors and transaction result-code handling
- MCP runtime validation, Action outputs/build setup and CLI executable packaging
- Repository links, deployment instructions, API/contributor documentation and phase claims
- README link separators and readiness report path
- Archived phase reports to docs/archive/

### Changed
- Upgraded @modelcontextprotocol/sdk from 0.5.0 to 1.24.0 (resolves CVE-2025-66414)
- Moved test-xdr-gen.js to archive (unused development script removed)

### Security
- Triaged 30+ dependency advisories; documented applicability and safe upgrade paths
- MCP SDK upgrade addresses DNS rebinding vulnerability (high severity, not applicable to stdio transport)

**Status**: Development snapshot. Core/diagnostics identify as 0.1.0. CLI/stellar/ui/web remain 0.0.1, integrations remain 0.1.0. Package versions need not imply synchronized publication. No npm release, GitHub release, or Marketplace listing has been created yet.

## Historical foundation

Initial pnpm/Turbo monorepo, Next.js application, TypeScript tooling and initial inspection tools were added in earlier commits. The earlier changelog's v0.0.1 release link was unverified; commit history is the evidence for those changes.
