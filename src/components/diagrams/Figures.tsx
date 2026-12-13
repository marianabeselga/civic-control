import { Icon, type IconName } from '../ui/Icon';

// Live figures embedded in the Research & Design documentation. Each has a
// Mermaid equivalent in the Markdown source so the diagram also renders on GitHub.

function Arrow() {
  return <span className="hidden md:grid place-items-center text-faint" aria-hidden="true"><Icon name="handoff" size={18} /></span>;
}

export function PillarsFigure() {
  const items: { icon: IconName; t: string; d: string }[] = [
    { icon: 'orchestration', t: 'Agent orchestration', d: 'Who does what, with which tools, in which order' },
    { icon: 'shield', t: 'Safety monitoring', d: 'Signals that behaviour has left its expected bounds' },
    { icon: 'oversight', t: 'Human oversight', d: 'Authorised people decide, intervene or stop' },
    { icon: 'audit', t: 'Accountability', d: 'Reconstruct actions, authority and interventions' },
  ];
  return (
    <figure className="my-8">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] gap-2 items-stretch">
        {items.map((x, i) => (
          <div key={x.t} className="contents">
            <div className="rounded-2xl bg-white/[0.03] ring-1 ring-inset ring-line-strong p-4">
              <span className="grid place-items-center h-9 w-9 rounded-xl bg-accent/15 text-accent-2"><Icon name={x.icon} size={18} /></span>
              <p className="text-[14px] font-semibold mt-3">{x.t}</p>
              <p className="text-[12.5px] text-muted mt-1 leading-snug">{x.d}</p>
            </div>
            {i < items.length - 1 && <Arrow />}
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-xl bg-accent/[0.08] ring-1 ring-inset ring-accent/25 px-4 py-2.5 text-[12.5px] text-accent-2 text-center">
        All four functions write to one shared accountability record, so evidence is collected during operation rather than reconstructed afterwards.
      </div>
      <figcaption className="text-[12px] text-faint mt-2">Figure 1 · How the four functions of CIVIC CONTROL relate (proposed design).</figcaption>
    </figure>
  );
}

export function AccountabilityFigure() {
  const dims: { k: string; t: string; d: string; icon: IconName }[] = [
    { k: 'A', t: 'Actor identification', d: 'Provider, deploying institution, responsible team, authorised operator, agent and sub-agents', icon: 'users' },
    { k: 'B', t: 'Authority and permissions', d: 'Responsibilities, approved permissions, tool and data access, autonomy limits, policies', icon: 'key' },
    { k: 'C', t: 'Action traceability', d: 'Actions, delegations and handoffs, data and tool access, policy checks, warnings', icon: 'activity' },
    { k: 'D', t: 'Human oversight and intervention', d: 'Approval requests, decisions, escalations, suspensions, overrides, timestamps', icon: 'gavel' },
  ];
  return (
    <figure className="my-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {dims.map((x) => (
          <div key={x.k} className="rounded-2xl bg-white/[0.03] ring-1 ring-inset ring-line-strong p-4">
            <div className="flex items-center gap-2">
              <span className="grid place-items-center h-7 w-7 rounded-lg bg-surface-2 text-accent-2 text-[13px] font-bold">{x.k}</span>
              <Icon name={x.icon} size={15} className="text-faint" />
            </div>
            <p className="text-[13.5px] font-semibold mt-2.5 leading-snug">{x.t}</p>
            <p className="text-[12px] text-muted mt-1 leading-snug">{x.d}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center py-2 text-faint" aria-hidden="true">
        <span className="text-[11.5px]">linked by shared identifiers: actor · permission · policy · action · case</span>
        <Icon name="chevronDown" size={16} />
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-surface-2 to-[#241a44] ring-1 ring-inset ring-accent/40 p-5 flex items-start gap-4">
        <span className="grid place-items-center h-10 w-10 shrink-0 rounded-xl bg-accent/25 text-accent-2 font-bold">E</span>
        <div>
          <p className="text-[15px] font-semibold">Incident reconstruction</p>
          <p className="text-[12.5px] text-muted mt-1">Connects actors, permissions, actions, policies and interventions into one sequence that operators and auditors can inspect.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
        <div className="rounded-xl bg-ok/[0.06] ring-1 ring-inset ring-ok/25 p-3.5">
          <p className="text-[12px] font-medium text-ok">What the framework supports</p>
          <p className="text-[12.5px] mt-1">Evidence collection, authority mapping, control responsibilities and intervention records for institutional review.</p>
        </div>
        <div className="rounded-xl bg-crit/[0.06] ring-1 ring-inset ring-crit/25 p-3.5">
          <p className="text-[12px] font-medium text-crit">What it does not do</p>
          <p className="text-[12.5px] mt-1">Determine legal liability. That remains with competent human, institutional and legal processes.</p>
        </div>
      </div>
      <figcaption className="text-[12px] text-faint mt-2">Figure 2 · The CIVIC CONTROL accountability model: five dimensions (proposed product framework).</figcaption>
    </figure>
  );
}

export function PaletteFigure() {
  const sw = [
    ['Background', '#100D1C'], ['Surface', '#1B162A'], ['Secondary surface', '#30205B'], ['Primary accent', '#A78BFA'],
    ['Secondary accent', '#C4B5FD'], ['Main text', '#F4F1FA'], ['Muted text', '#A8A0B8'],
    ['Success', '#6CC59A'], ['Warning', '#E9B04F'], ['Critical', '#E07A82'],
  ];
  return (
    <figure className="my-8">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {sw.map(([n, c]) => (
          <div key={n} className="rounded-xl ring-1 ring-inset ring-line overflow-hidden">
            <div className="h-12" style={{ background: c }} />
            <div className="px-2.5 py-2"><p className="text-[12px] font-medium">{n}</p><p className="font-mono text-[11px] text-muted">{c}</p></div>
          </div>
        ))}
      </div>
      <figcaption className="text-[12px] text-faint mt-2">Figure 3 · Design tokens. Status colours are reserved for status and never used as decoration.</figcaption>
    </figure>
  );
}

export const figures: Record<string, () => React.JSX.Element> = {
  pillars: PillarsFigure,
  'accountability-model': AccountabilityFigure,
  palette: PaletteFigure,
};
