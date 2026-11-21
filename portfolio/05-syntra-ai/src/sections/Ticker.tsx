const EVENTS = [
  ['agent', 'ops-07 reconciled 214 invoices against the ledger'],
  ['flow', 'returns-eu approved 31 refunds under policy'],
  ['assist', 'answered 96% of Tuesday’s pricing questions without hand-off'],
  ['agent', 'sales-02 enriched 480 new leads and routed 37'],
  ['insight', 'flagged a 12% rise in checkout drop-off on mobile'],
  ['flow', 'onboarding-v4 provisioned 18 new accounts'],
  ['agent', 'support-11 drafted 142 replies, 9 sent for review'],
  ['insight', 'forecast updated: Q4 demand +6.4% on last cycle'],
] as const;

const TONE: Record<string, string> = { agent: 'text-violet-hi', flow: 'text-cyan-hi', assist: 'text-mint', insight: 'text-amber' };

/** A strip of scripted platform activity under the hero. */
export function Ticker() {
  const row = (
    <ul className="flex shrink-0 items-center" aria-hidden="true">
      {EVENTS.map(([kind, text]) => (
        <li key={text} className="flex items-center gap-3 whitespace-nowrap px-7">
          <span className={`eyebrow ${TONE[kind]}`}>{kind}</span>
          <span className="text-[0.86rem] text-mist">{text}</span>
          <span className="ml-7 size-1 rounded-full bg-line" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative border-y border-line/70 bg-navy/60">
      <p className="sr-only">Examples of the work SYNTRA agents would do, shown as simulated activity.</p>
      <div className="flex items-center">
        <p className="eyebrow relative z-10 hidden shrink-0 items-center gap-2 border-r border-line/70 bg-navy px-5 py-4 text-dim sm:flex">
          <span className="size-1.5 rounded-full bg-mint" style={{ animation: 'blink 1.6s ease-in-out infinite' }} />
          Simulated activity
        </p>
        <div className="overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
          <div className="flex w-max motion-reduce:[animation-play-state:paused]" style={{ animation: 'ticker 58s linear infinite' }}>
            {row}
            {row}
          </div>
        </div>
      </div>
    </div>
  );
}
