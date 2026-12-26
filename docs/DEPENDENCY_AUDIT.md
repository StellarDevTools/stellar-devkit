# Dependency audit

Last measured: 2026-12-26 with `pnpm audit` (pnpm 8.15.0).

| | Before | After |
| --- | ---: | ---: |
| Critical | 3 | 0 |
| High | 25 | 8 |
| Moderate | 34 | 6 |
| Low | 9 | 2 |
| **Total** | **71** | **16** |

## What changed

- `next` and `eslint-config-next` moved from 15.5.26 to `^15.5.31`, which fixes the critical Next.js advisory and the related high and moderate ones.
- `pnpm.overrides` in the root `package.json` force patched versions of transitive packages: `hono`, `@hono/node-server`, `follow-redirects`, `axios`, `cross-spawn`, `undici`, `qs`, `semver`, `body-parser`, `@fastify/busboy`, `source-map-js`, `vite`, `postcss`, `fast-uri` and `ip-address`.
- `vitest` is on 5.x and `@modelcontextprotocol/sdk` on 1.x from earlier work.

CI fails on any critical advisory (`pnpm audit --audit-level critical`).

## Remaining advisories

| Package | Severity | Reached through | Why it remains | Exposure |
| --- | --- | --- | --- | --- |
| `toml` (6 advisories) | High | `@stellar/stellar-sdk` 13.x | The SDK pins a vulnerable range. Overriding to the patched major would change the SDK's parser API. Waiting on an SDK release. | The SDK parses `stellar.toml` files. DevKit does not call that code. Project Doctor uses its own TOML parser for local `Cargo.toml` files. Do not point Doctor at untrusted repositories. |
| `zod` | High | `@modelcontextprotocol/sdk` | The SDK requires zod 3. | Used for MCP tool input validation over stdio. Inputs come from the local MCP client. |
| `postcss-selector-parser` (2) | Moderate | `tailwindcss` 3.x | Build-time only. | Processes this repository's own CSS. |
| `minimatch` (2), `semver` | Moderate | `@typescript-eslint` 7.x | Major version jumps would break the linter. | Dev only. |
| `parse5` | High | `jsdom` (web component tests) | The patched release is a major version newer than jsdom supports. | Test-only. Parses fixed markup rendered by our own components. |
| `turbo` (2), `esbuild` | Low and moderate | Build tooling | Dev only. | Not shipped. |

## How to re-check

```bash
pnpm audit                       # everything
pnpm audit --prod                # shipped dependencies only
pnpm audit --audit-level critical  # what CI enforces
```

After changing dependencies run `pnpm install`, commit `pnpm-lock.yaml`, then run lint, typecheck, test and build.

## Follow-up

Tracked in [issue #14](https://github.com/StellarDevTools/stellar-devkit/issues/14): upgrade `@stellar/stellar-sdk` when it ships a patched `toml`, move `@typescript-eslint` to the next major, and enable Dependabot.
