import Link from 'next/link';
import { TOOLS } from '@/lib/tools';

const FEATURED = ['/tools/transaction', '/tools/errors', '/tools/xdr'];

export default function HomePage() {
  const featured = TOOLS.filter((tool) => FEATURED.includes(tool.href));

  return (
    <div className="mx-auto max-w-5xl space-y-14 px-4 py-14">
      <section className="space-y-5 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Find out why your Stellar transaction failed
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          Read-only inspection and diagnostics for Stellar and Soroban. Decode
          XDR, explain contract errors and inspect transactions, contracts,
          accounts and events. No wallet, no keys, no sign-up.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/tools"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Open the tools
          </Link>
          <a
            href="https://github.com/StellarDevTools/stellar-devkit"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-border px-5 py-2.5 text-sm font-medium hover:bg-secondary"
          >
            View on GitHub
          </a>
        </div>
      </section>

      <section aria-labelledby="start-here" className="space-y-4">
        <h2 id="start-here" className="text-2xl font-semibold">
          Start here
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {featured.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-lg border border-border p-5 transition-colors hover:border-primary"
            >
              <h3 className="font-semibold">{tool.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="interfaces" className="space-y-4">
        <h2 id="interfaces" className="text-2xl font-semibold">
          One core, four interfaces
        </h2>
        <p className="text-muted-foreground">
          The same inspection code runs in this web app, a command line tool,
          an MCP server for AI assistants, and a GitHub Action that checks
          Soroban projects on every pull request.
        </p>
        <pre className="overflow-x-auto rounded-lg border border-border bg-secondary p-4 font-mono text-sm">
{`stellar-dev explain "Error(Auth, InvalidAction)"
stellar-dev contract <CONTRACT_ID> --network testnet
stellar-dev doctor ./my-contract`}
        </pre>
        <p className="text-sm text-muted-foreground">
          The CLI is run from a source checkout for now. See the{' '}
          <a
            href="https://github.com/StellarDevTools/stellar-devkit#quickstart"
            className="underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            quickstart
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="safety" className="rounded-lg border border-border p-6">
        <h2 id="safety" className="text-xl font-semibold">
          Read-only by design
        </h2>
        <p className="mt-2 text-muted-foreground">
          Requests go straight from your browser to the public Stellar RPC and
          Horizon endpoints you select. Nothing here signs or submits a
          transaction, and nothing is stored on a server.
        </p>
      </section>
    </div>
  );
}
