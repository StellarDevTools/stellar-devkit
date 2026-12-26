export interface ToolInfo {
  title: string;
  description: string;
  href: string;
  /** Tools without a web interface are listed with the command that provides them. */
  cli?: string;
}

export const TOOLS: ToolInfo[] = [
  {
    title: 'Transaction Inspector',
    description: 'Look up a transaction by hash: status, operations, contract events and an explanation of failures.',
    href: '/tools/transaction',
  },
  {
    title: 'Error Explainer',
    description: 'Paste a Soroban or Stellar error and get likely causes and fixes.',
    href: '/tools/errors',
  },
  {
    title: 'XDR Decoder',
    description: 'Decode a base64 transaction envelope into readable operations.',
    href: '/tools/xdr',
  },
  {
    title: 'Contract Inspector',
    description: 'Read a deployed contract\u2019s WASM hash, size and instance TTL ledgers.',
    href: '/tools/contract',
  },
  {
    title: 'Event Viewer',
    description: 'Query contract events by ledger and contract with decoded topics and values.',
    href: '/tools/events',
  },
  {
    title: 'Account Inspector',
    description: 'View an account\u2019s balances, signers, thresholds and flags from Horizon.',
    href: '/tools/account',
  },
  {
    title: 'RPC Health',
    description: 'Check that an RPC endpoint is reachable and measure its latency.',
    href: '/tools/network',
  },
  {
    title: 'Simulation',
    description: 'Dry-run a contract call to see its return value, fees, resources and events without signing.',
    href: '/tools/simulate',
  },
  {
    title: 'Project Doctor',
    description: 'Validate a local Soroban project\u2019s manifests and toolchain. Runs against local files, so it is only available from the CLI and GitHub Action.',
    href: '/tools',
    cli: 'stellar-dev doctor ./my-contract',
  },
];
