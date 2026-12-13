import { useEffect, useMemo, useState } from 'react';
import type { InterventionType, ProvenanceStep } from '../types';
import { useNav, useStore } from '../state/store';
import { cx } from '../lib/util';
import { Button, Card, CardHeader, Empty, Mono, Notice, PageHeader, SearchInput, Segmented, Tag } from '../components/ui/primitives';
import { Icon, type IconName } from '../components/ui/Icon';
import { ResponsibilityMap } from '../components/diagrams/ResponsibilityMap';
import { actionRecords, incidents } from '../data/audit';

type Tab = 'records' | 'map' | 'provenance' | 'incident' | 'log';

export const stepMeta: Record<ProvenanceStep['kind'], { icon: IconName; tone: string; label: string }> = {
  trigger: { icon: 'user', tone: 'text-info bg-info/12', label: 'Initial event' },
  agent: { icon: 'cpu', tone: 'text-accent-2 bg-accent/14', label: 'Agent action' },
  handoff: { icon: 'handoff', tone: 'text-accent-2 bg-accent/14', label: 'Handoff' },
  tool: { icon: 'tool', tone: 'text-info bg-info/12', label: 'Tool access' },
  policy: { icon: 'policies', tone: 'text-muted bg-white/[0.06]', label: 'Policy check' },
  permission: { icon: 'lock', tone: 'text-warn bg-warn/12', label: 'Permission check' },
  approval: { icon: 'oversight', tone: 'text-accent-2 bg-accent/14', label: 'Human approval' },
  alert: { icon: 'alert', tone: 'text-crit bg-crit/12', label: 'Alert' },
  intervention: { icon: 'gavel', tone: 'text-ok bg-ok/12', label: 'Intervention' },
  outcome: { icon: 'check', tone: 'text-ok bg-ok/12', label: 'Outcome' },
};

const outcomeTone = { completed: 'ok', denied: 'crit', held: 'accent', pending: 'accent' } as const;

function Records({ onProvenance }: { onProvenance: (id: string) => void }) {
  const { state } = useStore();
  const { focus } = useNav();
  const [open, setOpen] = useState<string | null>(focus?.startsWith('ACT-') ? focus : 'ACT-88213');
  const [agent, setAgent] = useState<string>(focus?.startsWith('AG-') ? focus : 'all');
  const [q, setQ] = useState('');
  const rows = actionRecords.filter((r) => (agent === 'all' || r.agentId === agent) && (!q || (r.id + r.action + r.caseRef).toLowerCase().includes(q.toLowerCase())));
  const name = (id: string) => state.agents.find((a) => a.id === id)?.name ?? id;
  const questions = (r: typeof actionRecords[number]) => [
    { q: 'Which agent performed the action?', a: `${name(r.agentId)} (${r.agentId})`, icon: 'cpu' as IconName },
    { q: 'Which institution or team deployed it?', a: r.deployedBy, icon: 'building' as IconName },
    { q: 'Who authorised its permissions?', a: r.permissionsAuthorisedBy, icon: 'key' as IconName },
    { q: 'Which policy governed the action?', a: r.policy, icon: 'policies' as IconName },
    { q: 'Which tools and data were accessed?', a: r.toolsAndData.join(' · '), icon: 'database' as IconName },
    { q: 'Was human approval required?', a: r.approvalRequired, icon: 'oversight' as IconName },
    { q: 'Did an operator intervene?', a: r.operatorIntervened, icon: 'gavel' as IconName },
    { q: 'What evidence was recorded?', a: r.evidence.join(' · '), icon: 'file' as IconName },
  ];
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-line">
        <label className="flex items-center gap-2 text-[12.5px] text-muted">Agent
          <select value={agent} onChange={(e) => setAgent(e.target.value)} className="h-8 rounded-lg bg-surface px-2 text-[13px] text-ink ring-1 ring-inset ring-line outline-none focus:ring-accent/60">
            <option value="all">All agents</option>
            {state.agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <div className="flex-1 min-w-48"><SearchInput label="Search records" value={q} onChange={setQ} placeholder="Search by record, case or action" /></div>
      </div>
      <ul className="divide-y divide-line">
        {rows.map((r) => {
          const expanded = open === r.id;
          return (
            <li key={r.id}>
              <button onClick={() => setOpen(expanded ? null : r.id)} aria-expanded={expanded}
                className="w-full grid grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:grid-cols-[4.5rem_6.5rem_minmax(0,1fr)_9rem_6rem_1.25rem] items-center gap-3 px-5 py-3.5 text-left hover:bg-white/[0.025]">
                <span className="font-mono text-[12px] text-faint num">{r.time}</span>
                <Mono className="hidden sm:block">{r.id}</Mono>
                <span className="min-w-0"><span className="block text-[13.5px] truncate">{r.action}</span><span className="block text-[12px] text-muted truncate">{name(r.agentId)} · {r.caseRef}</span></span>
                <span className="hidden sm:block text-[12px] text-muted truncate">{r.policy.split(' · ')[0]}</span>
                <Tag tone={outcomeTone[r.outcome]} className="capitalize justify-self-start">{r.outcome}</Tag>
                <Icon name="chevronDown" size={15} className={cx('text-faint transition-transform hidden sm:block', expanded && 'rotate-180')} />
              </button>
              {expanded && (
                <div className="fade-in px-5 pb-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
                    {questions(r).map((x) => (
                      <div key={x.q} className="rounded-xl bg-white/[0.025] ring-1 ring-inset ring-line p-3">
                        <p className="flex items-center gap-1.5 text-[11.5px] text-accent-2"><Icon name={x.icon} size={13} />{x.q}</p>
                        <p className="text-[12.5px] mt-1.5 leading-snug">{x.a}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Button size="sm" icon="layers" onClick={() => onProvenance(r.id)}>View decision provenance</Button>
                    <span className="text-[12px] text-faint">Record compiled from logs. Integrity verification is not implemented in this prototype.</span>
                  </div>
                </div>
              )}
            </li>
          );
        })}
        {rows.length === 0 && <li><Empty title="No records match" /></li>}
      </ul>
    </Card>
  );
}

function StepList({ steps, active, onPick }: { steps: ProvenanceStep[]; active?: number; onPick?: (i: number) => void }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const m = stepMeta[s.kind];
        const on = active === i;
        return (
          <li key={i} className="relative grid grid-cols-[4.5rem_2.25rem_minmax(0,1fr)] gap-3">
            <span className={cx('font-mono text-[12px] pt-2 num', on ? 'text-ink' : 'text-faint')}>{s.time}</span>
            <span className="relative flex justify-center">
              {i < steps.length - 1 && <span className="absolute top-9 bottom-0 w-px bg-line-strong" />}
              <span className={cx('relative z-[1] grid place-items-center h-8 w-8 rounded-full mt-0.5', m.tone, on && 'ring-2 ring-accent')}><Icon name={m.icon} size={15} /></span>
            </span>
            <button disabled={!onPick} onClick={() => onPick?.(i)}
              className={cx('text-left rounded-xl px-3 py-2 mb-3 transition-colors disabled:cursor-default', on ? 'bg-surface-2/70 ring-1 ring-inset ring-accent/40' : onPick && 'hover:bg-white/[0.03]')}>
              <span className="block text-[11.5px] text-muted">{m.label} · {s.actor}</span>
              <span className="block text-[13.5px] font-medium leading-snug">{s.text}</span>
              {s.detail && <span className="block text-[12.5px] text-muted mt-0.5">{s.detail}</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function Provenance({ initial }: { initial?: string }) {
  const [id, setId] = useState(initial ?? 'ACT-88213');
  useEffect(() => { if (initial) setId(initial); }, [initial]);
  const { state } = useStore();
  const r = actionRecords.find((x) => x.id === id)!;
  const agent = state.agents.find((a) => a.id === r.agentId);
  const chain = [
    { k: 'Deployed by', v: r.deployedBy },
    { k: 'Permissions authorised by', v: r.permissionsAuthorisedBy },
    { k: 'Governing policy', v: r.policy },
    { k: 'Acting agent', v: `${agent?.name} · ${agent?.autonomy}` },
    { k: 'Human authorisation', v: r.approvalRequired },
  ];
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-6 items-start">
      <Card>
        <CardHeader title="Significant actions" subtitle="Select an action to trace" />
        <ul className="px-2 pb-2">
          {actionRecords.map((x) => (
            <li key={x.id}>
              <button onClick={() => setId(x.id)} aria-current={id === x.id} className={cx('w-full text-left rounded-lg px-3 py-2.5', id === x.id ? 'bg-surface-2/70' : 'hover:bg-white/[0.04]')}>
                <span className="flex justify-between"><Mono className="text-[11px]">{x.id}</Mono><span className="font-mono text-[11px] text-faint">{x.time}</span></span>
                <span className="block text-[13px] leading-snug mt-0.5">{x.action}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="p-6">
        <p className="text-[12px] text-muted">Decision provenance · {r.caseRef}</p>
        <h2 className="text-[18px] font-semibold leading-snug mt-0.5">{r.action}</h2>
        <h3 className="text-[12.5px] font-medium text-muted mt-5 mb-2">Chain of authority</h3>
        <ol className="grid grid-cols-1 md:grid-cols-5 gap-2">
          {chain.map((c, i) => (
            <li key={c.k} className="relative rounded-xl bg-white/[0.025] ring-1 ring-inset ring-line p-3">
              <span className="text-[11px] text-accent-2">{i + 1}. {c.k}</span>
              <p className="text-[12.5px] mt-1 leading-snug">{c.v}</p>
            </li>
          ))}
        </ol>
        <h3 className="text-[12.5px] font-medium text-muted mt-6 mb-3">Sequence of events</h3>
        <StepList steps={r.provenance} />
      </Card>
    </div>
  );
}

function IncidentReconstruction({ initial }: { initial?: string }) {
  const { state } = useStore();
  const [id, setId] = useState(initial ?? 'INC-0412');
  const [i, setI] = useState(0);
  const [hidden, setHidden] = useState<Set<ProvenanceStep['kind']>>(new Set());
  useEffect(() => { if (initial) setId(initial); }, [initial]);
  useEffect(() => setI(0), [id]);
  const inc = incidents.find((x) => x.id === id)!;
  const alert = state.alerts.find((a) => a.id === inc.alertId)!;
  const names = inc.agents.map((a) => state.agents.find((x) => x.id === a)?.name ?? a);

  const events = useMemo(() => {
    const linkedApprovals = state.approvals.filter((a) => a.linkedAlert === inc.alertId).map((a) => a.id);
    const live: ProvenanceStep[] = state.interventions
      .filter((n) => n.ref === inc.alertId || linkedApprovals.includes(n.ref) || (n.type === 'suspension' || n.type === 'reinstatement') && names.includes(n.target))
      .filter((n) => n.time >= inc.opened)
      .map((n) => ({ time: n.time, actor: `${n.role} · ${n.person}`, kind: 'intervention', text: `${n.type[0].toUpperCase()}${n.type.slice(1)}: ${n.target}`, detail: n.note }));
    const outcome: ProvenanceStep = alert.state === 'resolved'
      ? { time: alert.resolution!.time, actor: alert.resolution!.by, kind: 'outcome', text: alert.resolution!.outcome, detail: alert.resolution!.note }
      : { time: '—', actor: 'Current state', kind: 'outcome', text: `Open: alert ${alert.state}, awaiting operator resolution`, detail: 'Outcome recorded when an operator resolves the alert.' };
    return [...inc.events, ...live.sort((a, b) => a.time.localeCompare(b.time)), outcome];
  }, [inc, state.interventions, state.approvals, alert, names]);

  const visible = events.map((e, idx) => ({ e, idx })).filter(({ e }) => !hidden.has(e.kind));
  const cur = Math.min(i, events.length - 1);
  const kinds: ProvenanceStep['kind'][] = Array.from(new Set(events.map((e: ProvenanceStep) => e.kind)));
  const toggle = (k: ProvenanceStep['kind']) => setHidden((h) => { const n = new Set(h); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const e = events[cur];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Select incident" value={id} onChange={setId} options={incidents.map((x) => ({ value: x.id, label: `${x.id} · ${x.title}` }))} />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,360px)] gap-6 items-start">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12px] text-muted">{inc.id} · linked alert {inc.alertId} · opened {inc.opened}</p>
              <h2 className="text-[18px] font-semibold mt-0.5">{inc.title}</h2>
              <p className="text-[13px] text-muted mt-1 max-w-2xl">{inc.summary}</p>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="Step through incident">
              <Button size="sm" tone="ghost" icon="stepb" aria-label="Previous event" onClick={() => setI(Math.max(0, cur - 1))} disabled={cur === 0} />
              <span className="text-[12px] text-muted num w-16 text-center">{cur + 1} / {events.length}</span>
              <Button size="sm" tone="ghost" icon="stepf" aria-label="Next event" onClick={() => setI(Math.min(events.length - 1, cur + 1))} disabled={cur === events.length - 1} />
            </div>
          </div>
          {/* Scrubber */}
          <div className="mt-5 flex items-center gap-1" aria-hidden="true">
            {events.map((ev, idx) => (
              <button key={idx} tabIndex={-1} onClick={() => setI(idx)} title={`${ev.time} · ${ev.text}`}
                className={cx('h-2 flex-1 rounded-full transition-colors', idx <= cur ? (ev.kind === 'alert' ? 'bg-crit' : ev.kind === 'intervention' ? 'bg-ok' : 'bg-accent') : 'bg-white/[0.08]', hidden.has(ev.kind) && 'opacity-30')} />
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-4" aria-label="Filter event types">
            {kinds.map((k) => (
              <button key={k} onClick={() => toggle(k)} aria-pressed={!hidden.has(k)}
                className={cx('inline-flex items-center gap-1.5 h-7 rounded-full px-2.5 text-[12px] ring-1 ring-inset', hidden.has(k) ? 'text-faint ring-line line-through' : 'text-ink ring-line-strong bg-white/[0.04]')}>
                <Icon name={stepMeta[k].icon} size={12} />{stepMeta[k].label}
              </button>
            ))}
          </div>
          <div className="mt-6">
            <StepList steps={visible.map((v) => v.e)} active={visible.findIndex((v) => v.idx === cur)} onPick={(vi) => setI(visible[vi].idx)} />
          </div>
        </Card>
        <div className="space-y-4 xl:sticky xl:top-[84px]">
          <Card className="p-5">
            <p className="text-[12px] text-muted">Selected event</p>
            <p className="mt-1 flex items-center gap-2"><span className={cx('grid place-items-center h-7 w-7 rounded-full', stepMeta[e.kind].tone)}><Icon name={stepMeta[e.kind].icon} size={14} /></span><span className="text-[13px] font-medium">{stepMeta[e.kind].label}</span><span className="ml-auto font-mono text-[12px] text-faint">{e.time}</span></p>
            <p className="text-[15px] font-semibold mt-3 leading-snug">{e.text}</p>
            <p className="text-[12.5px] text-muted mt-1">{e.actor}</p>
            {e.detail && <p className="text-[13px] mt-2">{e.detail}</p>}
          </Card>
          <Card className="p-5">
            <p className="text-[12.5px] font-medium mb-2">Actors involved</p>
            <div className="flex flex-wrap gap-1.5">{names.map((n) => <Tag key={n}>{n}</Tag>)}<Tag tone="ok">Operations supervisor</Tag></div>
            <p className="text-[12.5px] font-medium mt-4 mb-2">Questions for review</p>
            <ul className="text-[12.5px] text-muted space-y-1.5">
              <li>Were permissions scoped as intended at each step?</li>
              <li>Did controls act before or after the effect?</li>
              <li>When did a human first see the event, and what did they do?</li>
              <li>Which control relied on the agent’s own report?</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

const logTypes: ('all' | InterventionType)[] = ['all', 'approval', 'rejection', 'escalation', 'override', 'suspension', 'reinstatement', 'information request', 'acknowledgement', 'resolution'];

function InterventionLog() {
  const { state } = useStore();
  const [type, setType] = useState<'all' | InterventionType>('all');
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState(false);
  const rows = state.interventions.filter((n) => (type === 'all' || n.type === type) && (!q || (n.target + n.note + n.ref + n.person).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.time.localeCompare(a.time));
  const tone: Record<InterventionType, 'ok' | 'crit' | 'warn' | 'accent' | 'info' | 'default'> = {
    approval: 'ok', rejection: 'crit', escalation: 'warn', override: 'accent', suspension: 'crit', reinstatement: 'ok', 'information request': 'info', acknowledgement: 'default', resolution: 'ok',
  };
  const copy = async () => {
    const csv = ['id,time,type,role,person,target,reference,note', ...rows.map((n) => [n.id, n.time, n.type, n.role, n.person, n.target, n.ref, n.note].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    try { await navigator.clipboard.writeText(csv); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
  };
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-line">
        <label className="flex items-center gap-2 text-[12.5px] text-muted">Type
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="h-8 rounded-lg bg-surface px-2 text-[13px] text-ink ring-1 ring-inset ring-line outline-none capitalize">
            {logTypes.map((t) => <option key={t} value={t} className="capitalize">{t === 'all' ? 'All types' : t}</option>)}
          </select>
        </label>
        <div className="flex-1 min-w-48"><SearchInput label="Search log" value={q} onChange={setQ} placeholder="Search by target, person or reference" /></div>
        <Button size="sm" icon={copied ? 'check' : 'copy'} onClick={copy}>{copied ? 'Copied' : 'Copy as CSV'}</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[12px] text-muted border-b border-line">
              <th className="font-medium px-5 py-2.5">Time</th><th className="font-medium px-3 py-2.5">Type</th><th className="font-medium px-3 py-2.5">Operator role</th>
              <th className="font-medium px-3 py-2.5">Target</th><th className="font-medium px-3 py-2.5">Rationale / note</th><th className="font-medium px-5 py-2.5">Reference</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n.id} className="border-b border-line last:border-0 align-top hover:bg-white/[0.02]">
                <td className="px-5 py-3 font-mono text-[12px] text-faint num whitespace-nowrap">{n.time}</td>
                <td className="px-3 py-3"><Tag tone={tone[n.type]} className="capitalize">{n.type}</Tag></td>
                <td className="px-3 py-3 whitespace-nowrap"><span className="block">{n.role}</span><span className="block text-[12px] text-muted">{n.person}</span></td>
                <td className="px-3 py-3 min-w-48">{n.target}</td>
                <td className="px-3 py-3 text-muted min-w-56">{n.note}</td>
                <td className="px-5 py-3"><Mono>{n.ref}</Mono></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <Empty title="No interventions match" />}
      </div>
    </Card>
  );
}

export function Audit() {
  const { focus } = useNav();
  const initialTab: Tab = focus?.startsWith('INC-') ? 'incident' : 'records';
  const [tab, setTab] = useState<Tab>(initialTab);
  const [prov, setProv] = useState<string | undefined>();
  useEffect(() => { if (focus?.startsWith('INC-')) setTab('incident'); else if (focus?.startsWith('ACT-') || focus?.startsWith('AG-')) setTab('records'); }, [focus]);

  return (
    <div>
      <PageHeader eyebrow="Accountability & Audit" title="Reconstruct what happened, and under whose authority"
        description="For every significant action: which agent acted, who deployed it, who authorised its permissions, which policy applied, what it accessed, whether a human approved or intervened, and what evidence exists." />
      <Notice tone="accent" icon="gavel" className="mb-5" title="Operational accountability is not legal liability">
        CIVIC CONTROL organises evidence, authority relationships, control responsibilities and intervention records to support human investigation, institutional review and legally informed assessment. It never determines that an individual, institution or AI provider is legally liable.
      </Notice>
      <div className="mb-5 overflow-x-auto">
        <Segmented label="Audit views" value={tab} onChange={setTab} options={[
          { value: 'records', label: 'Action records' }, { value: 'map', label: 'Responsibility map' }, { value: 'provenance', label: 'Decision provenance' },
          { value: 'incident', label: 'Incident reconstruction' }, { value: 'log', label: 'Human intervention log' },
        ]} />
      </div>
      {tab === 'records' && <Records onProvenance={(id) => { setProv(id); setTab('provenance'); }} />}
      {tab === 'map' && <Card className="p-6"><ResponsibilityMap /></Card>}
      {tab === 'provenance' && <Provenance initial={prov} />}
      {tab === 'incident' && <IncidentReconstruction initial={focus?.startsWith('INC-') ? focus : undefined} />}
      {tab === 'log' && <InterventionLog />}
    </div>
  );
}
