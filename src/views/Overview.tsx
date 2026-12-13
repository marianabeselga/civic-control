import { useMemo, useState } from 'react';
import type { FeedKind, Severity, ViewId } from '../types';
import { useNav, useStore } from '../state/store';
import { cx, severityMeta, severityRank, statusMeta } from '../lib/util';
import { Button, Card, CardHeader, DemoLabel, Meter, SearchInput, Segmented, SeverityBadge, StatusPill, Tag } from '../components/ui/primitives';
import { Icon, type IconName } from '../components/ui/Icon';
import { roles } from '../data/meta';

const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function Spark({ data, className }: { data: number[]; className?: string }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 24}`).join(' ');
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={cx('h-8 w-full', className)} aria-hidden="true">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function Metric({ label, value, unit, sub, icon, children, onClick }: { label: string; value: React.ReactNode; unit?: string; sub: React.ReactNode; icon: IconName; children?: React.ReactNode; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={cx('glass text-left p-4 flex flex-col gap-2 transition-colors', onClick && 'hover:border-line-strong hover:bg-white/[0.02]')}>
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] text-muted">{label}</span>
        <Icon name={icon} size={15} className="text-faint" />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[30px] leading-none font-semibold tracking-[-0.03em] num text-grad">{value}</span>
        {unit && <span className="text-[13px] text-muted">{unit}</span>}
      </div>
      <div className="text-[12px] text-muted">{sub}</div>
      {children}
    </Tag>
  );
}

const kindMeta: Record<FeedKind, { label: string; icon: IconName; tone: string }> = {
  agent: { label: 'Agent action', icon: 'cpu', tone: 'text-accent-2' },
  handoff: { label: 'Handoff', icon: 'handoff', tone: 'text-info' },
  human: { label: 'Human intervention', icon: 'user', tone: 'text-ok' },
  system: { label: 'System', icon: 'activity', tone: 'text-muted' },
  security: { label: 'Security', icon: 'shield', tone: 'text-warn' },
};

export function refTarget(ref?: string): { view: ViewId; id: string } | undefined {
  if (!ref) return;
  if (ref.startsWith('SEC-')) return { view: 'security', id: ref };
  if (ref.startsWith('APR-')) return { view: 'oversight', id: ref };
  if (ref.startsWith('ACT-')) return { view: 'audit', id: ref };
  if (ref.startsWith('AG-')) return { view: 'orchestration', id: ref };
  if (ref.startsWith('POL-')) return { view: 'policies', id: ref };
}

export function ActivityFeed({ limit = 14, compact }: { limit?: number; compact?: boolean }) {
  const { state, dispatch } = useStore();
  const { go } = useNav();
  const [kind, setKind] = useState<'all' | FeedKind>('all');
  const [q, setQ] = useState('');
  const rows = state.feed.filter((e) => (kind === 'all' || e.kind === kind) && (!q || (e.text + (e.ref ?? '')).toLowerCase().includes(q.toLowerCase())));
  const agentName = (id?: string) => state.agents.find((a) => a.id === id)?.name.replace(' Agent', '');
  return (
    <Card className="flex flex-col">
      <CardHeader icon="activity" title="Live activity" subtitle="Agent actions, handoffs, human interventions and system events"
        action={
          <button onClick={() => dispatch({ type: 'settings', patch: { liveFeed: !state.settings.liveFeed } })}
            className={cx('inline-flex items-center gap-1.5 h-7 rounded-full px-2.5 text-[11.5px] font-medium ring-1 ring-inset', state.settings.liveFeed ? 'text-ok ring-ok/30 bg-ok/10' : 'text-muted ring-line')}
            aria-pressed={state.settings.liveFeed}>
            <span className={cx('h-1.5 w-1.5 rounded-full', state.settings.liveFeed ? 'bg-ok pulse-dot' : 'bg-faint')} />
            {state.settings.liveFeed ? 'Live · simulated' : 'Paused'}
          </button>
        } />
      <div className="flex flex-wrap items-center gap-2 px-5 pb-3">
        <Segmented label="Filter activity by type" value={kind} onChange={setKind} options={[
          { value: 'all', label: 'All' }, { value: 'agent', label: 'Agents' }, { value: 'handoff', label: 'Handoffs' },
          { value: 'human', label: 'Human' }, { value: 'security', label: 'Security' }, { value: 'system', label: 'System' },
        ]} />
        {!compact && <div className="flex-1 min-w-40"><SearchInput label="Search activity" value={q} onChange={setQ} placeholder="Filter by case, agent or ID" /></div>}
      </div>
      <ol className="px-2 pb-2 overflow-y-auto max-h-[440px]">
        {rows.slice(0, limit).map((e) => {
          const m = kindMeta[e.kind];
          const tgt = refTarget(e.ref);
          return (
            <li key={e.id} className="fade-in grid grid-cols-[4.2rem_1.5rem_minmax(0,1fr)] items-start gap-2 rounded-lg px-3 py-2 hover:bg-white/[0.03]">
              <span className="font-mono text-[11.5px] text-faint pt-0.5 num">{e.time}</span>
              <span className={cx('pt-0.5', m.tone)} title={m.label}><Icon name={m.icon} size={15} /></span>
              <div className="text-[13px] leading-snug">
                {e.agentId && <span className="text-muted">{agentName(e.agentId)} · </span>}
                <span className="text-ink">{e.text}</span>
                {tgt && (
                  <button onClick={() => go(tgt.view, tgt.id)} className="ml-2 font-mono text-[11.5px] text-accent-2 hover:underline">{e.ref}</button>
                )}
              </div>
            </li>
          );
        })}
        {rows.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-muted">No events match this filter.</li>}
      </ol>
    </Card>
  );
}

export function Overview() {
  const { state } = useStore();
  const { go } = useNav();
  const s = state;

  const openAlerts = s.alerts.filter((a) => a.state !== 'resolved');
  const crit = openAlerts.filter((a) => a.severity === 'critical');
  const pending = s.approvals.filter((a) => a.state === 'pending');
  const rightsPending = pending.filter((a) => a.rightsAffecting).length;
  const running = s.agents.filter((a) => a.status !== 'suspended' && a.status !== 'idle').length;
  const suspended = s.agents.filter((a) => a.status === 'suspended');
  const health = Math.round(s.agents.reduce((n, a) => n + (a.status === 'suspended' ? 0 : a.health), 0) / s.agents.length);
  const decidedToday = s.interventions.filter((i) => ['approval', 'rejection'].includes(i.type)).length;

  const attention = useMemo(() => {
    const items: { id: string; sev: Severity; title: string; context: string; why: string; view: ViewId; cta: string }[] = [];
    crit.forEach((a) => items.push({ id: a.id, sev: 'critical', title: a.title, context: `${a.id} · ${s.agents.find((x) => x.id === a.agentId)?.name} · ${a.state}`, why: a.impact, view: 'security', cta: 'Investigate' }));
    suspended.forEach((a) => items.push({ id: a.id, sev: 'warning', title: `${a.name} is suspended`, context: `${a.id} · downstream handoffs paused`, why: 'Cases queue behind this agent until it is reinstated or work is reassigned.', view: 'orchestration', cta: 'Review agent' }));
    [...pending].sort((x, y) => severityRank[x.risk] - severityRank[y.risk] || Number(y.rightsAffecting) - Number(x.rightsAffecting)).forEach((a) =>
      items.push({ id: a.id, sev: a.risk, title: a.action, context: `${a.id} · decision by ${roles[a.decisionMaker].title}${a.rightsAffecting ? ' · affects a citizen’s benefits' : ''}`, why: `Due ${a.dueBy}`, view: 'oversight', cta: 'Decide' }));
    openAlerts.filter((a) => a.severity === 'warning' && a.state === 'open').forEach((a) => items.push({ id: a.id, sev: 'warning', title: a.title, context: `${a.id} · not yet acknowledged`, why: a.impact, view: 'security', cta: 'Review' }));
    return items;
  }, [s, crit, pending, suspended, openAlerts]);

  const headline = crit.length
    ? `${crit.length} critical ${crit.length === 1 ? 'alert needs' : 'alerts need'} attention, and ${pending.length} ${pending.length === 1 ? 'action is' : 'actions are'} waiting for a human decision.`
    : pending.length
      ? `No critical alerts. ${pending.length} ${pending.length === 1 ? 'action is' : 'actions are'} waiting for a human decision.`
      : 'No critical alerts and no pending decisions. Operations are within policy.';

  const flow = ['AG-INT', 'AG-CLS', 'AG-DOC', 'AG-ELG', 'AG-HRV', 'AG-RSP'].map((id) => s.agents.find((a) => a.id === id)!);

  return (
    <div className="space-y-6">
      {/* Situation summary: the operator should grasp system state in seconds. */}
      <section className="glass relative overflow-hidden p-6 lg:p-7">
        <div className="mesh" aria-hidden="true" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">Operations command center · {today}</p>
            <h1 className="mt-2 text-[30px] lg:text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] text-grad">
              {crit.length ? 'Attention required' : 'Operating within policy'}
            </h1>
            <p className="mt-2 text-[15px] text-muted">{headline}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <DemoLabel />
            <span className="text-[12px] text-muted">Workflow · Public Service Case Management</span>
          </div>
        </div>
        {/* Workflow strip */}
        <ol className="relative mt-6 grid grid-cols-3 md:grid-cols-6 gap-2" aria-label="Workflow state by agent">
          {flow.map((a, i) => {
            const m = statusMeta[a.status];
            return (
              <li key={a.id} className="relative">
                {i < flow.length - 1 && <span className="hidden md:block absolute top-[22px] left-[calc(100%-6px)] w-[calc(0.5rem+12px)] h-px bg-line-strong" />}
                <button onClick={() => go('orchestration', a.id)}
                  className={cx('w-full rounded-xl px-3 py-2.5 text-left ring-1 ring-inset transition-colors hover:bg-white/[0.04]',
                    a.status === 'flagged' ? 'ring-warn/35 bg-warn/[0.05]' : a.status === 'suspended' ? 'ring-crit/40 bg-crit/[0.06]' : a.status === 'awaiting' ? 'ring-accent/35 bg-accent/[0.06]' : 'ring-line bg-white/[0.02]')}>
                  <span className="flex items-center gap-1.5">
                    <span className={cx('h-2 w-2 rounded-full', m.dot, a.status === 'active' && 'pulse-dot', m.text)} />
                    <span className="text-[11px] text-faint">Step {i + 1}</span>
                  </span>
                  <span className="mt-1 block text-[13px] font-medium leading-tight">{a.name.replace(' Agent', '')}</span>
                  <span className={cx('block text-[11.5px] mt-0.5', m.text)}>{m.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Metrics */}
      <section aria-label="Operational metrics" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <Metric label="Active agents" value={running} unit={`of ${s.agents.length}`} icon="cpu" onClick={() => go('orchestration')}
          sub={<>{s.agents.filter((a) => a.status === 'flagged').length} under review · {suspended.length} suspended</>} />
        <Metric label="Tasks in progress" value={38} icon="layers" sub="Across 23 open cases">
          <span className="text-accent"><Spark data={[22, 26, 31, 29, 34, 40, 37, 35, 41, 38]} /></span>
        </Metric>
        <Metric label="Pending approvals" value={pending.length} icon="oversight" onClick={() => go('oversight')}
          sub={<span className={rightsPending ? 'text-accent-2' : ''}>{rightsPending} affect citizens’ benefits</span>} />
        <Metric label="Security alerts" value={openAlerts.length} unit="open" icon="shield" onClick={() => go('security')}
          sub={<span className="flex gap-2"><span className="text-crit">{crit.length} critical</span><span className="text-warn">{openAlerts.filter((a) => a.severity === 'warning').length} warning</span><span>{openAlerts.filter((a) => a.severity === 'info').length} info</span></span>} />
        <Metric label="Workflow completion" value={73} unit="%" icon="check" sub="61 of 84 cases completed today">
          <Meter value={73} tone="accent" label="Workflow completion" />
        </Metric>
        <Metric label="Agent health" value={health} unit="%" icon="activity" sub="Mean of 6 agents" onClick={() => go('orchestration')}>
          <div className="flex items-end gap-1 h-6" aria-hidden="true">
            {s.agents.map((a) => (
              <span key={a.id} title={`${a.name}: ${a.status === 'suspended' ? 'suspended' : a.health + '%'}`}
                className={cx('flex-1 rounded-sm', a.status === 'suspended' ? 'bg-crit/60' : a.health < 80 ? 'bg-warn' : 'bg-ok/70')}
                style={{ height: `${a.status === 'suspended' ? 15 : a.health}%` }} />
            ))}
          </div>
        </Metric>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Attention required */}
        <Card className="xl:col-span-7">
          <CardHeader icon="alert" title="Attention required" subtitle="Ordered by severity, then by effect on citizens"
            action={<Tag tone={attention.length ? 'accent' : 'ok'}>{attention.length} items</Tag>} />
          <ul className="px-3 pb-3 space-y-1.5">
            {attention.slice(0, 7).map((it) => (
              <li key={it.id + it.view}>
                <div className={cx('flex items-start gap-3 rounded-xl px-3 py-3 ring-1 ring-inset', it.sev === 'critical' ? 'ring-crit/30 bg-[linear-gradient(90deg,rgb(224_122_130/0.13),rgb(224_122_130/0.02)_60%,transparent)]' : 'ring-line bg-[linear-gradient(90deg,rgb(167_139_250/0.07),transparent_60%)]')}>
                  <span className={cx('mt-1 h-2 w-2 rounded-full shrink-0', severityMeta[it.sev].dot, it.sev === 'critical' && 'glow-crit')} />
                  <div className="flex-1">
                    <p className="text-[13.5px] font-medium leading-snug">{it.title}</p>
                    <p className="text-[12px] text-muted mt-0.5">{it.context}</p>
                    <p className="text-[12px] text-faint mt-1 line-clamp-1">{it.why}</p>
                  </div>
                  <Button size="sm" tone={it.sev === 'critical' ? 'primary' : 'secondary'} onClick={() => go(it.view, it.id)}>{it.cta}</Button>
                </div>
              </li>
            ))}
            {attention.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-muted">Nothing needs your attention right now.</li>}
          </ul>
        </Card>

        {/* Recent incidents */}
        <Card className="xl:col-span-5">
          <CardHeader icon="shield" title="Recent incidents" subtitle="Simulated security and operational events"
            action={<Button size="sm" tone="ghost" onClick={() => go('security')}>View all</Button>} />
          <ul className="px-3 pb-3">
            {[...s.alerts].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 6).map((a) => (
              <li key={a.id}>
                <button onClick={() => go('security', a.id)} className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-white/[0.04]">
                  <SeverityBadge severity={a.severity} compact />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[13px] truncate">{a.type}</span>
                    <span className="block text-[11.5px] text-muted truncate">{a.id} · {s.agents.find((x) => x.id === a.agentId)?.name}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-[11.5px] text-faint num">{a.time}</span>
                    <span className={cx('block text-[11.5px] capitalize', a.state === 'resolved' ? 'text-ok' : a.state === 'open' ? 'text-warn' : 'text-accent-2')}>{a.state}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8"><ActivityFeed /></div>
        <Card className="xl:col-span-4">
          <CardHeader icon="users" title="Human oversight today" subtitle="From the intervention log" />
          <dl className="grid grid-cols-2 gap-px bg-line mx-5 mb-4 rounded-xl overflow-hidden">
            {[
              ['Decisions recorded', decidedToday],
              ['Escalations', s.interventions.filter((i) => i.type === 'escalation').length],
              ['Suspensions', s.interventions.filter((i) => i.type === 'suspension').length],
              ['Overrides', s.interventions.filter((i) => i.type === 'override').length],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface px-4 py-3">
                <dt className="text-[12px] text-muted">{k}</dt>
                <dd className="text-[22px] font-semibold num mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="px-5 pb-5">
            <p className="text-[12.5px] text-muted mb-2">Agents by status</p>
            <ul className="space-y-2">
              {s.agents.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2">
                  <button onClick={() => go('orchestration', a.id)} className="text-[13px] hover:text-accent-2 truncate text-left">{a.name}</button>
                  <StatusPill status={a.status} />
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
