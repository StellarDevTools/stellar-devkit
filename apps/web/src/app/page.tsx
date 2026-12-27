import Link from 'next/link';
import { TOOLS } from '@/lib/tools';
import { Hero3D } from '@/components/hero-3d';
import { TerminalDemo } from '@/components/terminal-demo';
import { Reveal, Stagger, StaggerItem, TiltCard } from '@/components/motion';
import { ToolIcon } from '@/components/tool-icon';

const FEATURED = ['/tools/transaction', '/tools/errors', '/tools/xdr', '/tools/simulate'];

const STATS = [
  { value: '8', label: 'inspection tools' },
  { value: '4', label: 'interfaces' },
  { value: '0', label: 'keys or sign-ups' },
];

const STEPS = [
  { title: 'Paste', body: 'A transaction hash, XDR blob, contract ID or the error message you are stuck on.' },
  { title: 'Inspect', body: 'DevKit queries public RPC and Horizon endpoints straight from your browser or terminal.' },
  { title: 'Understand', body: 'Get decoded operations, events, fees and a plain explanation of what went wrong.' },
];

export default function HomePage() {
  const featured = TOOLS.filter((tool) => FEATURED.includes(tool.href));

  return (
    <div className="relative overflow-hidden">
      <section className="relative isolate">
        <div className="aurora" />
        <div className="grid-fade absolute inset-0 -z-10" />
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pb-10 pt-12 md:grid-cols-2 md:gap-8 md:pt-24">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Read-only. No keys, ever.
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              See why your Stellar transaction <span className="text-gradient">failed</span>
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Decode XDR, explain Soroban errors, simulate contract calls and inspect transactions,
              contracts, accounts and events. In your browser, your terminal, your CI or your AI assistant.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tools"
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:shadow-primary/50 active:translate-y-0"
              >
                Open the tools
              </Link>
              <a
                href="https://github.com/StellarDevTools/stellar-devkit"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border bg-card/60 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:-translate-y-0.5 hover:border-primary active:translate-y-0"
              >
                View on GitHub
              </a>
            </div>
          </div>
          <div className="relative -mt-2 h-[260px] sm:h-[340px] md:mt-0 md:h-[400px] lg:h-[440px]">
            <Hero3D className="absolute inset-0" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pb-20 sm:space-y-24 sm:pb-24">
        <Reveal>
          <TerminalDemo />
        </Reveal>

        <Reveal>
          <dl className="grid grid-cols-3 gap-3 text-center sm:gap-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-gradient text-4xl font-bold sm:text-5xl">{stat.value}</dt>
                <dd className="mt-1 text-xs text-muted-foreground sm:text-sm">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <section aria-labelledby="start-here" className="space-y-6">
          <Reveal>
            <h2 id="start-here" className="text-3xl font-bold tracking-tight">
              Start with the lookup you need
            </h2>
          </Reveal>
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((tool) => (
              <StaggerItem key={tool.href}>
                <Link href={tool.href} className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <TiltCard className="p-5">
                    <span className="mb-3 inline-flex rounded-lg bg-primary/15 p-2 text-primary">
                      <ToolIcon href={tool.href} />
                    </span>
                    <h3 className="font-semibold">{tool.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
                  </TiltCard>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <section aria-labelledby="how" className="space-y-6">
          <Reveal>
            <h2 id="how" className="text-3xl font-bold tracking-tight">
              How it works
            </h2>
          </Reveal>
          <Stagger as="div" className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <StaggerItem key={step.title}>
                <div className="h-full rounded-xl border border-border bg-card p-6">
                  <span className="text-gradient text-4xl font-bold">0{index + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{step.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <Reveal>
          <section
            aria-labelledby="cta"
            className="relative overflow-hidden rounded-2xl border border-border bg-card p-10 text-center"
          >
            <div className="aurora opacity-60" />
            <h2 id="cta" className="text-3xl font-bold tracking-tight">
              Debug with certainty, not guesswork
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Requests go straight from your browser to the public Stellar endpoints you choose.
              Nothing is signed, submitted or stored on a server.
            </p>
            <Link
              href="/tools"
              className="mt-6 inline-block rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition hover:-translate-y-0.5"
            >
              Try it now
            </Link>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
