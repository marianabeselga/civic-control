import { useEffect, useMemo, useState } from 'react';
import type { AlertState, Severity } from '../types';
import { useNav, useStore } from '../state/store';
import { cx, severityMeta, severityRank } from '../lib/util';
import { Button, Card, Dialog, Empty, KV, Mono, Notice, PageHeader, SearchInput, Segmented, SeverityBadge, StatusPill, Tag } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { SuspendControl } from '../components/ui/SuspendDialog';
import { incidents } from '../data/audit';
import { roles } from '../data/meta';

const stateTone: Record<AlertState, 'warn' | 'accent' | 'crit' | 'ok'> = { open: 'warn', acknowledged: 'accent', escalated: 'crit', resolved: 'ok' };

const OUTCOMES = [
  'Resolved — threat contained',
  'Resolved — configuration corrected',
  'Resolved — false positive',
  'Accepted risk — documented',
  'Referred for external review',
];

export function Security() {
  const { state, dispatch } = useStore();
  const { focus, go } = useNav();
  const [sev, setSev] = useState<'all' | Severity>('all');
  const [st, setSt] = useState<'active' | AlertState | 'all'>('active');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string>(focus?.startsWith('SEC-') ? focus : 'SEC-1041');
  const [dlg, setDlg] = useState<null | 'escalate' | 'resolve'>(null);
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState(OUTCOMES[0]);
  useEffect(() => { if (focus?.startsWith('SEC-')) { setSel(focus); setSt('all'); } }, [focus]);

  const list = useMemo(() => state.alerts
    .filter((a) => sev === 'all' || a.severity === sev)
    .filter((a) => st === 'all' || (st === 'active' ? a.state !== 'resolved' : a.state === st))
    .filter((a) => !q || (a.id + a.title + a.type + a.description).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => severityRank[a.severity] - severityRank[b.severity] || b.time.localeCompare(a.time)), [state.alerts, sev, st, q]);

  const a = state.alerts.find((x) => x.id === sel);
  const agent = a && state.agents.find((x) => x.id === a.agentId);
  const incident = a && incidents.find((i) => i.alertId === a.id);
  const canAct = state.role !== 'auditor';
  const counts = (s: Severity) => state.alerts.filter((x) => x.severity === s && x.state !== 'resolved').length;

  return (
    <div>
      <PageHeader eyebrow="Safety & Security" title="Security monitoring"
        description="Inspect, acknowledge, escalate and record the resolution of alerts. Every operator action is written to the intervention log." />

      <Notice tone="warn" icon="info" className="mb-5" title="All detection events are simulated">
        This prototype does not detect threats. The alerts below are scripted demonstration records that show how an operator would work with signals from real monitoring infrastructure.
      </Notice>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {(['critical', 'warning', 'info'] as Severity[]).map((s) => (
          <button key={s} onClick={() => setSev(sev === s ? 'all' : s)} aria-pressed={sev === s}
            className={cx('glass p-4 text-left transition-colors', sev === s && 'ring-2 ring-inset', sev === s && severityMeta[s].ring)}>
            <span className="flex items-center justify-between"><span className={cx('text-[12.5px] font-medium', severityMeta[s].text)}>{severityMeta[s].label}</span><SeverityBadge severity={s} compact /></span>
            <span className="block text-[26px] font-semibold num mt-1">{counts(s)}</span>
            <span className="block text-[12px] text-muted">{s === 'critical' ? 'Act now' : s === 'warning' ? 'Review today' : 'For awareness'} · unresolved</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-6 items-start">
        <Card className="flex flex-col">
          <div className="p-4 space-y-3 border-b border-line">
            <SearchInput label="Search alerts" value={q} onChange={setQ} placeholder="Search alerts, agents, IDs" />
            <Segmented label="Filter by status" value={st} onChange={setSt} options={[
              { value: 'active', label: 'Unresolved' }, { value: 'open', label: 'Open' }, { value: 'escalated', label: 'Escalated' },
              { value: 'resolved', label: 'Resolved' }, { value: 'all', label: 'All' },
            ]} />
          </div>
          <ul className="p-2 max-h-[640px] overflow-y-auto" aria-label="Alerts">
            {list.map((x) => (
              <li key={x.id}>
                <button onClick={() => setSel(x.id)} aria-current={sel === x.id}
                  className={cx('w-full text-left rounded-xl px-3 py-3 flex gap-3 transition-colors', sel === x.id ? 'bg-surface-2/70 ring-1 ring-inset ring-accent/30' : 'hover:bg-white/[0.04]')}>
                  <span className={cx('mt-1.5 h-2 w-2 rounded-full shrink-0', severityMeta[x.severity].dot)} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-muted truncate">{x.type}</span>
                      <span className="font-mono text-[11px] text-faint num">{x.time}</span>
                    </span>
                    <span className="block text-[13.5px] font-medium leading-snug mt-0.5">{x.title}</span>
                    <span className="flex items-center gap-2 mt-1.5">
                      <Mono className="text-[11px]">{x.id}</Mono>
                      <span className="text-[11.5px] text-faint truncate">{state.agents.find((g) => g.id === x.agentId)?.name}</span>
                      <Tag tone={stateTone[x.state]} className="ml-auto capitalize">{x.state}</Tag>
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && <Empty title="No alerts match these filters" body="Try another status or severity." />}
          </ul>
        </Card>

        {a && agent ? (
          <Card className="overflow-hidden">
            <div className={cx('h-1', severityMeta[a.severity].dot)} />
            <div className="p-6 border-b border-line">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={a.severity} />
                <Tag tone={stateTone[a.state]} className="capitalize">{a.state}</Tag>
                <Mono>{a.id}</Mono>
                <span className="ml-auto text-[12px] text-muted flex items-center gap-1.5"><Icon name="clock" size={13} />Today {a.time}</span>
              </div>
              <p className="text-[12.5px] text-muted mt-3">{a.type}</p>
              <h2 className="text-[20px] font-semibold tracking-[-0.01em] leading-snug">{a.title}</h2>
              <p className="text-[13.5px] text-ink/90 mt-2 max-w-3xl leading-relaxed">{a.description}</p>
              {canAct && a.state !== 'resolved' && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {a.state === 'open' && <Button tone="primary" icon="check" onClick={() => dispatch({ type: 'ack-alert', id: a.id })}>Acknowledge</Button>}
                  {a.state !== 'escalated' && <Button tone="warn" icon="escalate" onClick={() => { setNote(''); setDlg('escalate'); }}>Escalate</Button>}
                  <Button icon="file" onClick={() => { setNote(''); setOutcome(OUTCOMES[0]); setDlg('resolve'); }}>Record resolution</Button>
                  <SuspendControl agentId={a.agentId} refId={a.id} />
                </div>
              )}
              {!canAct && <p className="mt-4 text-[12.5px] text-muted">{roles[state.role].title}: read-only access to alerts.</p>}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-6 lg:border-r border-line space-y-5">
                <dl>
                  <KV k="Affected agent">
                    <button onClick={() => go('orchestration', agent.id)} className="hover:text-accent-2 text-left">{agent.name}</button>
                    <div className="mt-1"><StatusPill status={agent.status} /></div>
                  </KV>
                  <KV k="Associated workflow">{a.workflow}</KV>
                  <KV k="Relevant permissions"><ul className="space-y-1">{a.permissions.map((p) => <li key={p}><Mono>{p}</Mono></li>)}</ul></KV>
                  <KV k="Governing policy"><button onClick={() => go('policies', a.policyId)} className="text-accent-2 hover:underline">{a.policyId}</button></KV>
                  <KV k="Evidence recorded"><ul className="space-y-1 text-muted">{a.evidence.map((e) => <li key={e}>{e}</li>)}</ul></KV>
                </dl>
              </div>
              <div className="p-6 space-y-5">
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-1.5">Potential impact</h3>
                  <p className="text-[13.5px] leading-relaxed">{a.impact}</p>
                </section>
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-2">Recommended operator action</h3>
                  <ol className="space-y-2">
                    {a.recommended.map((r, i) => (
                      <li key={i} className="flex gap-2.5 text-[13.5px]"><span className="grid place-items-center h-5 w-5 shrink-0 rounded-full bg-accent/15 text-accent-2 text-[11px] font-semibold">{i + 1}</span>{r}</li>
                    ))}
                  </ol>
                </section>
                {a.resolution && (
                  <Notice tone="accent" icon="check" title={a.resolution.outcome}>
                    {a.resolution.note && <p>{a.resolution.note}</p>}
                    <p className="text-muted text-[12px] mt-1">{a.resolution.by} · {a.resolution.time}</p>
                  </Notice>
                )}
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-2">Alert history</h3>
                  <ol className="border-l border-line ml-1 space-y-2">
                    {a.history.map((h, i) => (
                      <li key={i} className="pl-3 relative text-[13px]"><span className="absolute -left-[4px] top-2 h-2 w-2 rounded-full bg-accent/70" /><span className="font-mono text-[11.5px] text-faint mr-2 num">{h.time}</span>{h.text}</li>
                    ))}
                  </ol>
                </section>
                {incident && (
                  <Button icon="rewind" onClick={() => go('audit', incident.id)}>Reconstruct incident {incident.id}</Button>
                )}
              </div>
            </div>
          </Card>
        ) : <Card><Empty icon="shield" title="Select an alert" body="Choose an alert from the list to see its details and actions." /></Card>}
      </div>

      <Dialog open={dlg === 'escalate'} onClose={() => setDlg(null)} title={`Escalate ${a?.id}`}
        footer={<><Button tone="ghost" onClick={() => setDlg(null)}>Cancel</Button>
          <Button tone="warn" disabled={state.settings.requireRationale && note.trim().length < 5} onClick={() => { dispatch({ type: 'escalate-alert', id: a!.id, note }); setDlg(null); }}>Escalate and log</Button></>}>
        <p className="text-[13px] text-muted mb-3">The alert is assigned to the Governance lead (M. Duarte) under POL-ESC-02. Your note is recorded in the intervention log.</p>
        <label className="block">
          <span className="text-[12.5px] text-muted">Note for the Governance lead</span>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you have checked and why it needs escalation"
            className="mt-1 w-full rounded-lg bg-white/[0.04] p-3 text-[14px] ring-1 ring-inset ring-line focus:ring-accent/60 outline-none" />
        </label>
      </Dialog>

      <Dialog open={dlg === 'resolve'} onClose={() => setDlg(null)} title={`Record resolution · ${a?.id}`}
        footer={<><Button tone="ghost" onClick={() => setDlg(null)}>Cancel</Button>
          <Button tone="primary" disabled={state.settings.requireRationale && note.trim().length < 5} onClick={() => { dispatch({ type: 'resolve-alert', id: a!.id, outcome, note }); setDlg(null); }}>Record resolution</Button></>}>
        <div className="space-y-3">
          <label className="block">
            <span className="text-[12.5px] text-muted">Outcome</span>
            <select value={outcome} onChange={(e) => setOutcome(e.target.value)} className="mt-1 w-full h-10 rounded-lg bg-surface px-3 text-[14px] ring-1 ring-inset ring-line focus:ring-accent/60 outline-none">
              {OUTCOMES.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12.5px] text-muted">What was done</span>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Actions taken, evidence reviewed, follow-up owners"
              className="mt-1 w-full rounded-lg bg-white/[0.04] p-3 text-[14px] ring-1 ring-inset ring-line focus:ring-accent/60 outline-none" />
          </label>
          <p className="text-[12px] text-muted">A resolution records operational handling. It is not a finding of fault or liability.</p>
        </div>
      </Dialog>
    </div>
  );
}
