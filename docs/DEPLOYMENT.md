# Web deployment

The web app is a Next.js 15 application in `apps/web`. The tools are fully client-side: requests go from the browser to public Stellar RPC and Horizon endpoints, so no server secrets are required.

For Vercel, import the repository and set:

- Framework: Next.js
- Root directory: `apps/web`
- Include source files outside the root directory: enabled (workspace packages are required)
- Install command: `pnpm install --frozen-lockfile`
- Build command: `cd ../.. && pnpm exec turbo run build --filter=@stellar-devkit/web...`
- Output directory: Next.js default `.next`, relative to `apps/web`
- Node.js: 22

`apps/web/vercel.json` supplies the install and build commands for this configuration. The repository pins pnpm 8.15.0. Commit lockfile updates and do not disable frozen installs to work around mismatches.

Public RPC and Horizon endpoints must allow browser requests (CORS). Never put private provider credentials in browser code or `NEXT_PUBLIC` variables. Mainnet has no default public RPC, so users supply their own endpoint.

## Verify a build locally

```bash
pnpm build
pnpm --filter @stellar-devkit/web start
```

Open each route under `/tools` and try the example buttons. A successful build does not prove live-network workflows work, so check at least one lookup per tool before announcing a deployment.
