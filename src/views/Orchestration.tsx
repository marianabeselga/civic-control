import { useEffect, useRef, useState } from 'react';
import type { Agent } from '../types';
import { useNav, useStore } from '../state/store';
import { cx, statusMeta } from '../lib/util';
import { Button, Card, DemoLabel, KV, Meter, Mono, PageHeader, Segmented, SeverityBadge, StatusPill, Tag } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { SuspendControl } from '../components/ui/SuspendDialog';
import { policyById } from '../data/policies';

// Canvas geometry (snake layout, 3 columns). Coordinates in canvas pixels.
const W = 190, H = 136, GX = 48, ROW2 = 316;
const col = (i: number) => i * (W + GX);
const POS: Record<string, { x: number; y: number }> = {
  'AG-INT': { x: col(0), y: 84 }, 'AG-CLS': { x: col(1), y: 84 }, 'AG-DOC': { x: col(2), y: 84 },
  'AG-RSP': { x: col(0), y: ROW2 }, 'AG-HRV': { x: col(1), y: ROW2 }, 'AG-ELG': { x: col(2), y: ROW2 },
};
const CW = col(2) + W, CH = ROW2 + H + 108;

function Edge({ d, state, label, lx, ly }: { d: string; state: 'active' | 'paused' | 'idle' | 'blocked' | 'human'; label?: string; lx?: number; ly?: number }) {
  const stroke = { active: '#A78BFA', paused: '#E07A82', idle: 'rgb(196 181 253 / .28)', blocked: '#E07A82', human: '#6CC59A' }[state];
  return (
    <g>
      <path d={d} fill="none" stroke={stroke} strokeOpacity={state === 'idle' ? 1 : 0.85} strokeWidth={1.6}
        className={state === 'active' ? 'flow-dash' : undefined} strokeDasharray={state === 'blocked' ? '3 5' : state === 'paused' ? '2 6' : undefined}
        markerEnd={`url(#arrow-${state})`} />
      {label && (
        <text x={lx} y={ly} textAnchor="middle" className="fill-current" fill={stroke} fontSize="11" fontWeight={500}>{label}</text>
      )}
    </g>
  );
}

function Node({ agent, selected, onSelect, upstreamPaused, alerts }: { agent: Agent; selected: boolean; onSelect: () => void; upstreamPaused: boolean; alerts: number }) {
  const p = POS[agent.id];
  const m = statusMeta[agent.status];
  return (
    <button onClick={onSelect} aria-pressed={selected} aria-label={`${agent.name}, ${m.label}. ${agent.task}`}
      style={{ left: p.x, top: p.y, width: W, height: H }}
      className={cx('absolute rounded-2xl p-3 text-left flex flex-col transition-all',
        'backdrop-blur ring-1 ring-inset',
        selected ? 'ring-2 ring-accent bg-[linear-gradient(160deg,rgb(124_92_224/0.35),rgb(48_32_91/0.25)_50%,rgb(20_16_34/0.6))] shadow-[0_0_0_6px_rgb(167_139_250/0.12),0_0_40px_-6px_rgb(167_139_250/0.55),0_16px_40px_-12px_rgb(0_0_0/0.7)]' : 'ring-line-strong hover:ring-accent/50 bg-[linear-gradient(160deg,rgb(124_92_224/0.14),rgb(27_22_42/0.85)_45%,rgb(20_16_34/0.9))]',
        agent.status === 'suspended' && 'opacity-90 bg-crit/[0.06]',
        agent.status === 'flagged' && !selected && 'ring-warn/50')}>
      <span className="flex items-center justify-between gap-2">
        <span className={cx('flex items-center gap-1.5 text-[11px] font-medium', m.text)}>
          <span className={cx('h-1.5 w-1.5 rounded-full', m.dot, agent.status === 'active' && 'pulse-dot')} />{m.label}
        </span>
        {alerts > 0 && <span className="text-[10.5px] font-semibold rounded-full bg-crit/20 text-crit px-1.5">{alerts} alert{alerts > 1 && 's'}</span>}
      </span>
      <span className="mt-1.5 text-[13.5px] font-semibold leading-tight text-ink truncate">{agent.name.replace(' Agent', '')}</span>
      <span className="font-mono text-[10.5px] text-faint mt-0.5 truncate">{agent.id} · Agent</span>
      <span className="mt-1.5 text-[11.5px] text-muted leading-snug line-clamp-2">{upstreamPaused && agent.status !== 'suspended' ? 'Waiting · upstream agent suspended' : agent.task}</span>
      <span className="mt-auto flex items-center justify-between text-[10.5px] text-faint">
        <span className="flex items-center gap-1"><Icon name="clock" size={11} />{agent.lastActivity}</span>
        <span>{agent.queue} queued</span>
      </span>
      {agent.subAgents && (
        <span className="absolute -bottom-3 right-3 rounded-full bg-surface-2 px-2 py-0.5 text-[10.5px] text-accent-2 ring-1 ring-accent/30">+ {agent.subAgents.length} sub-agent</span>
      )}
    </button>
  );
}

function Canvas({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const { state } = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.max(0.68, Math.min(1.15, el.clientWidth / (CW + 8)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ag = (id: string) => state.agents.find((a) => a.id === id)!;
  const edgeState = (from: string): 'active' | 'paused' | 'idle' => {
    const a = ag(from);
    if (a.status === 'suspended') return 'paused';
    return a.status === 'active' ? 'active' : 'idle';
  };
  const suspendedIds = state.agents.filter((a) => a.status === 'suspended').map((a) => a.id);
  const order = ['AG-INT', 'AG-CLS', 'AG-DOC', 'AG-ELG', 'AG-HRV', 'AG-RSP'];
  const firstSuspended = order.findIndex((id) => suspendedIds.includes(id));
  const upstreamPaused = (id: string) => firstSuspended >= 0 && order.indexOf(id) > firstSuspended;
  const alertCount = (id: string) => state.alerts.filter((a) => a.agentId === id && a.state !== 'resolved' && a.severity === 'critical').length;
  const blockedOpen = state.alerts.find((a) => a.id === 'SEC-1040')?.state !== 'resolved';

  const midY1 = 84 + H / 2, midY2 = ROW2 + H / 2;
  return (
    <div ref={wrap} className="w-full overflow-x-auto pb-1">
      <div style={{ width: CW * scale, height: CH * scale }} className="mx-auto">
        <div className="relative origin-top-left" style={{ width: CW, height: CH, transform: `scale(${scale})` }}>
          <svg width={CW} height={CH} className="absolute inset-0" aria-hidden="true">
            <defs>
              {(['active', 'paused', 'idle', 'blocked', 'human'] as const).map((k) => (
                <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0L10 5L0 10z" fill={{ active: '#A78BFA', paused: '#E07A82', idle: 'rgb(196 181 253 / .4)', blocked: '#E07A82', human: '#6CC59A' }[k]} />
                </marker>
              ))}
            </defs>
            {/* citizen → intake */}
            <Edge d={`M${W / 2} 50 L${W / 2} 82`} state="active" />
            <Edge d={`M${col(0) + W} ${midY1} L${col(1) - 2} ${midY1}`} state={edgeState('AG-INT')} />
            <Edge d={`M${col(1) + W} ${midY1} L${col(2) - 2} ${midY1}`} state={edgeState('AG-CLS')} />
            <Edge d={`M${col(2) + W / 2} ${84 + H} L${col(2) + W / 2} ${ROW2 - 2}`} state={edgeState('AG-DOC')} label="handoff" lx={col(2) + W / 2 + 30} ly={(84 + H + ROW2) / 2 + 4} />
            <Edge d={`M${col(2)} ${midY2} L${col(1) + W + 2} ${midY2}`} state={edgeState('AG-ELG')} />
            <Edge d={`M${col(1)} ${midY2} L${col(0) + W + 2} ${midY2}`} state={edgeState('AG-HRV')} />
            {/* human review ↔ authorised official */}
            <Edge d={`M${col(1) + W / 2 - 14} ${ROW2 + H} L${col(1) + W / 2 - 14} ${CH - 52}`} state="human" />
            <Edge d={`M${col(1) + W / 2 + 14} ${CH - 52} L${col(1) + W / 2 + 14} ${ROW2 + H + 2}`} state="human" />
            {/* response → citizen notice */}
            <Edge d={`M${W / 2} ${ROW2 + H} L${W / 2} ${CH - 48}`} state={edgeState('AG-RSP') === 'paused' ? 'paused' : 'idle'} />
            {/* blocked delegation attempt */}
            {blockedOpen && (
              <Edge d={`M${col(2) + 30} ${ROW2} C ${col(2) - 20} ${ROW2 - 70}, ${col(0) + W + 20} ${ROW2 - 70}, ${col(0) + W - 30} ${ROW2 - 2}`} state="blocked"
                label="Blocked delegation · SEC-1040" lx={col(1) + W / 2} ly={ROW2 - 58} />
            )}
          </svg>
          {/* Source and human nodes */}
          <div className="absolute rounded-xl px-3 py-2 ring-1 ring-inset ring-line bg-white/[0.03]" style={{ left: 0, top: 0, width: W }}>
            <p className="text-[11px] text-faint flex items-center gap-1"><Icon name="user" size={11} /> Trigger</p>
            <p className="text-[12.5px] font-medium">Citizen submits request</p>
          </div>
          <div className="absolute rounded-xl px-3 py-2 ring-1 ring-inset ring-line bg-white/[0.03]" style={{ left: 0, top: CH - 46, width: W }}>
            <p className="text-[11px] text-faint flex items-center gap-1"><Icon name="file" size={11} /> Output</p>
            <p className="text-[12.5px] font-medium">Notice to citizen</p>
          </div>
          <div className="absolute rounded-xl px-3 py-2 ring-1 ring-inset ring-ok/40 bg-ok/[0.06]" style={{ left: col(1), top: CH - 50, width: W }}>
            <p className="text-[11px] text-ok flex items-center gap-1"><Icon name="gavel" size={11} /> Human decision point</p>
            <p className="text-[12.5px] font-medium">Authorised public official</p>
          </div>
          {state.agents.map((a) => (
            <Node key={a.id} agent={a} selected={selected === a.id} onSelect={() => onSelect(a.id)} upstreamPaused={upstreamPaused(a.id)} alerts={alertCount(a.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

type Tab = 'overview' | 'permissions' | 'tools' | 'activity' | 'dependencies';

function Inspector({ id }: { id: string }) {
  const { state } = useStore();
  const { go } = useNav();
  const [tab, setTab] = useState<Tab>('overview');
  const a = state.agents.find((x) => x.id === id)!;
  const name = (i: string) => state.agents.find((x) => x.id === i)?.name ?? i;
  const related = state.alerts.filter((x) => x.agentId === id);
  const approvals = state.approvals.filter((x) => x.agentId === id && x.state === 'pending');
  const out = { ok: 'ok', denied: 'crit', held: 'accent', flagged: 'warn' } as const;

  return (
    <Card className="flex flex-col">
      <div className="px-5 pt-5 pb-4 border-b border-line">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11.5px] text-faint">{a.id}</p>
            <h2 className="text-[18px] font-semibold tracking-[-0.01em] mt-0.5">{a.name}</h2>
          </div>
          <StatusPill status={a.status} pulse />
        </div>
        <p className="text-[13px] text-muted mt-2">{a.purpose}</p>
        {a.note && <p className="mt-2 text-[12.5px] text-accent-2 flex gap-1.5"><Icon name="info" size={14} className="mt-0.5 shrink-0" />{a.note}</p>}
        <div className="flex flex-wrap gap-2 mt-4">
          <SuspendControl agentId={a.id} size="sm" />
          <Button size="sm" icon="audit" onClick={() => go('audit', a.id)}>Audit trail</Button>
        </div>
      </div>
      <div className="px-5 pt-3"><Segmented label="Agent detail sections" value={tab} onChange={setTab} options={[
        { value: 'overview', label: 'Overview' }, { value: 'permissions', label: 'Permissions' }, { value: 'tools', label: 'Tools' },
        { value: 'activity', label: 'Activity' }, { value: 'dependencies', label: 'Links' },
      ]} /></div>
      <div className="px-5 py-4 text-[13px]">
        {tab === 'overview' && (
          <dl>
            <KV k="Assigned task">{a.task}</KV>
            <KV k="Autonomy">{a.autonomy}</KV>
            <KV k="Responsible team">{a.team}</KV>
            <KV k="Institutional owner">{a.owner}</KV>
            <KV k="Last activity"><span className="font-mono num">{a.lastActivity}</span></KV>
            <KV k="Operational health">
              <div className="flex items-center gap-3"><Meter value={a.status === 'suspended' ? 0 : a.health} tone={a.health < 80 ? 'warn' : 'ok'} label="Agent health" /><span className="num w-10 text-right">{a.status === 'suspended' ? '—' : a.health + '%'}</span></div>
            </KV>
            <KV k="Governing policies">
              <div className="flex flex-wrap gap-1.5">{a.policyIds.map((p) => (
                <button key={p} onClick={() => go('policies', p)}><Tag tone="accent">{p}</Tag></button>
              ))}</div>
            </KV>
            {(related.some((r) => r.state !== 'resolved') || approvals.length > 0) && (
              <KV k="Needs attention">
                <ul className="space-y-1.5">
                  {related.filter((r) => r.state !== 'resolved').map((r) => (
                    <li key={r.id}><button onClick={() => go('security', r.id)} className="flex items-center gap-2 hover:text-accent-2"><SeverityBadge severity={r.severity} compact /><span>{r.id} · {r.type}</span></button></li>
                  ))}
                  {approvals.map((r) => (
                    <li key={r.id}><button onClick={() => go('oversight', r.id)} className="flex items-center gap-2 hover:text-accent-2"><Tag tone="accent">Approval</Tag><span>{r.id}</span></button></li>
                  ))}
                </ul>
              </KV>
            )}
          </dl>
        )}
        {tab === 'permissions' && (
          <ul className="space-y-2">
            {a.permissions.map((p) => (
              <li key={p.scope + p.access} className="rounded-xl bg-white/[0.025] ring-1 ring-inset ring-line p-3">
                <div className="flex items-center justify-between gap-2">
                  <Mono>{p.scope}</Mono>
                  <Tag tone={p.access === 'read' ? 'info' : p.access === 'write' ? 'warn' : 'crit'}>{p.access}</Tag>
                </div>
                {p.constraint && <p className="text-[12.5px] text-muted mt-1.5">Constraint: {p.constraint}</p>}
                <p className="text-[12px] text-faint mt-1.5">Granted by {p.grantedBy} · <button className="text-accent-2 hover:underline" onClick={() => go('policies', p.policyId)}>{p.policyId}</button></p>
              </li>
            ))}
            <p className="text-[12px] text-faint pt-1">Configured permissions. Whether each was enforced is shown per rule in Governance Policies.</p>
          </ul>
        )}
        {tab === 'tools' && (
          <ul className="divide-y divide-line">
            {a.tools.map((t) => (
              <li key={t.name} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex items-center gap-2"><Icon name="tool" size={14} className="text-faint" />{t.name}</span>
                <span className="text-[12px] text-muted text-right">{t.access}</span>
              </li>
            ))}
          </ul>
        )}
        {tab === 'activity' && (
          <ol className="relative border-l border-line ml-1.5 space-y-3">
            {a.recentActions.map((r, i) => (
              <li key={i} className="pl-4 relative">
                <span className={cx('absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface', { ok: 'bg-ok', denied: 'bg-crit', held: 'bg-accent', flagged: 'bg-warn' }[r.outcome ?? 'ok'])} />
                <p className="font-mono text-[11.5px] text-faint num">{r.time}</p>
                <p className="text-[13px]">{r.text}</p>
                {r.outcome && <Tag tone={out[r.outcome]} className="mt-1">{r.outcome}</Tag>}
              </li>
            ))}
          </ol>
        )}
        {tab === 'dependencies' && (
          <dl>
            <KV k="Depends on">{a.dependsOn.length ? a.dependsOn.map((d) => <button key={d} onClick={() => go('orchestration', d)} className="block hover:text-accent-2">{name(d)}</button>) : 'Citizen intake (trigger)'}</KV>
            <KV k="Hands off to">{a.handsOffTo.length ? a.handsOffTo.map((d) => <button key={d} onClick={() => go('orchestration', d)} className="block hover:text-accent-2">{name(d)}</button>) : 'Citizen notice (after approval)'}</KV>
            <KV k="Delegation">{a.subAgents ? a.subAgents.map((s) => <span key={s.name} className="block"><span className="text-ink">{s.name}</span><span className="block text-[12px] text-muted">{s.purpose}</span></span>) : 'No sub-agents'}</KV>
            <KV k="Allowed routes">Defined in <button className="text-accent-2 hover:underline" onClick={() => go('policies', 'POL-ESC-02')}>POL-ESC-02</button>. Routes outside the allowlist are blocked at the gateway (simulated).</KV>
          </dl>
        )}
      </div>
    </Card>
  );
}

export function Orchestration() {
  const { focus } = useNav();
  const { state } = useStore();
  const [selected, setSelected] = useState(focus && focus.startsWith('AG-') ? focus : 'AG-DOC');
  useEffect(() => { if (focus?.startsWith('AG-')) setSelected(focus); }, [focus]);
  const pol = policyById('POL-ESC-02');
  const suspended = state.agents.filter((a) => a.status === 'suspended');

  return (
    <div>
      <PageHeader eyebrow="Agent Orchestration" title="Public Service Case Management"
        description="Six agents prepare a case; an authorised public official decides. Select an agent to inspect its task, permissions, tools and recent actions.">
        <DemoLabel />
      </PageHeader>
      {suspended.length > 0 && (
        <div className="mb-4 rounded-xl bg-crit/[0.07] ring-1 ring-inset ring-crit/25 px-4 py-3 text-[13px] flex items-center gap-2">
          <Icon name="pause" size={16} className="text-crit" />
          {suspended.map((s) => s.name).join(', ')} suspended. Handoffs downstream are paused and cases are held.
        </div>
      )}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <p className="text-[14px] font-semibold">Workflow map</p>
              <p className="text-[12.5px] text-muted">Handoff routes follow {pol?.id} v{pol?.version}</p>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-muted" aria-label="Legend">
              <li className="flex items-center gap-1.5"><span className="w-5 h-px bg-accent" />Active handoff</li>
              <li className="flex items-center gap-1.5"><span className="w-5 h-px bg-ok" />Human decision loop</li>
              <li className="flex items-center gap-1.5"><span className="w-5 border-t border-dashed border-crit" />Blocked or paused</li>
            </ul>
          </div>
          <div className="dot-grid rounded-xl -mx-2 px-2 py-3"><Canvas selected={selected} onSelect={setSelected} /></div>
        </Card>
        <div className="xl:sticky xl:top-[84px]"><Inspector id={selected} /></div>
      </div>
    </div>
  );
}
