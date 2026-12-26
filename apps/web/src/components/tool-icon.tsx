/** Simple line icons keyed by tool route. */
const PATHS: Record<string, string> = {
  '/tools/transaction': 'M4 7h16M4 12h10M4 17h6M17 14l2 2 3-4',
  '/tools/errors': 'M12 8v5m0 3h.01M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  '/tools/xdr': 'M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16',
  '/tools/contract': 'M12 2l9 5v10l-9 5-9-5V7l9-5zm0 0v20M3 7l9 5 9-5',
  '/tools/events': 'M13 2L4 14h7l-1 8 9-12h-7l1-8z',
  '/tools/account': 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0',
  '/tools/network': 'M3 12h4l3-8 4 16 3-8h4',
  '/tools/simulate': 'M5 3l14 9-14 9V3z',
  '/tools': 'M8 9l3 3-3 3m5 0h4M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
};

export function ToolIcon({ href, className = 'h-5 w-5' }: { href: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={PATHS[href] ?? PATHS['/tools']} />
    </svg>
  );
}
