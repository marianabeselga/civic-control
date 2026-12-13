import { useEffect, useMemo, useState } from 'react';
import type { ApprovalState } from '../types';
import { useNav, useStore } from '../state/store';
import { cx, severityRank } from '../lib/util';
import { Button, Card, Empty, Mono, Notice, PageHeader, Segmented, SeverityBadge, Tag } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { SuspendControl } from '../components/ui/SuspendDialog';
import { roles } from '../data/meta';
import { policyById } from '../data/policies';

const stateLabel: Record<ApprovalState, { label: string; tone: 'accent' | 'ok' | 'crit' | 'warn' | 'info' }> = {
  pending: { label: 'Awaiting decision', tone: 'accent' },
  approved: { label: 'Approved', tone: 'ok' },
  rejected: { label: 'Rejected', tone: 'crit' },
  escalated: { label: 'Escalated', tone: 'warn' },
  'info-requested': { label: 'Information requested', tone: 'info' },
};

const evTone = { verified: 'ok', missing: 'warn', flagged: 'crit', info: 'default' } as const;

export function Oversight() {
  const { state, dispatch } = useStore();
  const { focus, go } = useNav();
  const [filter, setFilter] = useState<'pending' | 'decided' | 'all'>('pending');
  const [rightsOnly, setRightsOnly] = useState(false);
  const [sel, setSel] = useState<string>(focus?.startsWith('APR-') ? focus : 'APR-2207');
  const [rationale, setRationale] = useState('');
  const [attest, setAttest] = useState(false);
  useEffect(() => { if (focus?.startsWith('APR-')) { setSel(focus); setFilter('all'); } }, [focus]);
  useEffect(() => { setRationale(''); setAttest(false); }, [sel]);

  const list = useMemo(() => state.approvals
    .filter((a) => filter === 'all' || (filter === 'pending' ? a.state === 'pending' : a.state !== 'pending'))
    .filter((a) => !rightsOnly || a.rightsAffecting)
    .sort((a, b) => Number(b.state === 'pending') - Number(a.state === 'pending') || severityRank[a.risk] - severityRank[b.risk]), [state.approvals, filter, rightsOnly]);

  const r = state.approvals.find((x) => x.id === sel);
  const me = roles[state.role];
  const agent = r && state.agents.find((a) => a.id === r.agentId);
  const pol = r && policyById(r.policyId);
  const authorised = r && state.role === r.decisionMaker;
  const needsText = state.settings.requireRationale && rationale.trim().length < 5;
  const canEscalate = state.role !== 'auditor';

  const decide = (outcome: Exclude<ApprovalState, 'pending'>) => r && dispatch({ type: 'decide', id: r.id, outcome, rationale: rationale.trim() });

  return (
    <div>
      <PageHeader eyebrow="Human Oversight" title="Approval queue"
        description="Actions that need human authorisation before they run. Agents recommend; authorised people decide, and every decision is recorded with role, time and rationale.">
        <span className="text-[12.5px] text-muted">Acting as <span className="text-ink font-medium">{me.title}</span></span>
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)] gap-6 items-start">
        <Card>
          <div className="p-4 flex flex-wrap items-center gap-3 border-b border-line">
            <Segmented label="Filter approvals" value={filter} onChange={setFilter} options={[
              { value: 'pending', label: 'Pending', count: state.approvals.filter((a) => a.state === 'pending').length },
              { value: 'decided', label: 'Decided' }, { value: 'all', label: 'All' },
            ]} />
            <label className="flex items-center gap-2 text-[12.5px] text-muted cursor-pointer">
              <input type="checkbox" checked={rightsOnly} onChange={(e) => setRightsOnly(e.target.checked)} className="accent-[#A78BFA] h-4 w-4" />
              Affects citizens only
            </label>
          </div>
          <ul className="p-2 max-h-[700px] overflow-y-auto">
            {list.map((x) => {
              const ag = state.agents.find((a) => a.id === x.agentId);
              return (
                <li key={x.id}>
                  <button onClick={() => setSel(x.id)} aria-current={sel === x.id}
                    className={cx('w-full text-left rounded-xl px-3 py-3 transition-colors', sel === x.id ? 'bg-surface-2/70 ring-1 ring-inset ring-accent/30' : 'hover:bg-white/[0.04]')}>
                    <span className="flex items-center gap-2">
                      <SeverityBadge severity={x.risk} compact />
                      <Mono className="text-[11px]">{x.id}</Mono>
                      {x.rightsAffecting && <Tag tone="accent">Citizen rights</Tag>}
                      <span className="ml-auto text-[11px] text-faint">Due {x.dueBy}</span>
                    </span>
                    <span className="block text-[13.5px] font-medium leading-snug mt-1.5">{x.action}</span>
                    <span className="flex items-center justify-between gap-2 mt-1.5 text-[11.5px] text-muted">
                      <span className="truncate">{ag?.name} · decision by {roles[x.decisionMaker].title}</span>
                      <Tag tone={stateLabel[x.state].tone}>{stateLabel[x.state].label}</Tag>
                    </span>
                  </button>
                </li>
              );
            })}
            {list.length === 0 && <Empty title="Queue clear" body="No approval requests match this filter." />}
          </ul>
        </Card>

        {r && agent ? (
          <Card className="overflow-hidden">
            <div className="p-6 border-b border-line">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <Mono>{r.id}</Mono><span>·</span><span>{r.caseRef}</span><span>·</span><span>Requested {r.requested}</span><span>·</span><span>Due {r.dueBy}</span>
                <Tag tone={stateLabel[r.state].tone} className="ml-auto">{stateLabel[r.state].label}</Tag>
              </div>
              <h2 className="text-[20px] font-semibold tracking-[-0.01em] leading-snug mt-2">{r.action}</h2>
              <p className="text-[13px] text-muted mt-1">Requested by <button className="text-ink hover:text-accent-2" onClick={() => go('orchestration', agent.id)}>{agent.name}</button> · {agent.team}</p>
              {r.rightsAffecting && (
                <Notice tone="accent" icon="gavel" className="mt-4" title="This action affects a citizen’s benefits">
                  It must follow the institution’s applicable human decision-making procedure. The agent’s output below is a recommendation. Only the authorised decision-maker can take the decision, and that decision is recorded as theirs.
                </Notice>
              )}
            </div>

            {/* Recommendation vs. decision: deliberately different visual treatments. */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-6 border-b border-line">
              <section className="rounded-2xl border border-dashed border-accent/45 bg-accent/[0.05] p-4" aria-label="AI-generated recommendation">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-accent-2"><Icon name="sparkle" size={14} />AI-generated recommendation · not a decision</p>
                <p className="text-[17px] font-semibold mt-2">{r.recommendation.summary}</p>
                <p className="text-[13px] text-muted mt-1">{r.recommendation.basis}</p>
                {r.recommendation.caveat && <p className="text-[12.5px] text-warn mt-3 flex gap-1.5"><Icon name="alert" size={14} className="mt-0.5 shrink-0" />{r.recommendation.caveat}</p>}
              </section>
              <section className={cx('rounded-2xl p-4 ring-1 ring-inset', r.decision ? 'bg-ok/[0.06] ring-ok/30' : 'bg-white/[0.025] ring-line-strong')} aria-label="Authorised human decision">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-ok"><Icon name="gavel" size={14} />Authorised human decision</p>
                {r.decision ? (
                  <>
                    <p className="text-[17px] font-semibold mt-2">{stateLabel[r.decision.outcome].label}</p>
                    <p className="text-[13px] mt-1">{r.decision.role} · {r.decision.by} · {r.decision.time}</p>
                    {r.decision.rationale && <p className="text-[13px] text-muted mt-2">“{r.decision.rationale}”</p>}
                  </>
                ) : (
                  <>
                    <p className="text-[17px] font-semibold mt-2 text-muted">No decision recorded</p>
                    <p className="text-[13px] mt-1">Authorised decision-maker: <span className="text-ink font-medium">{roles[r.decisionMaker].title}</span></p>
                    <p className="text-[12.5px] text-muted mt-1">{roles[r.decisionMaker].mandate}</p>
                  </>
                )}
              </section>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-6 lg:border-r border-line space-y-5">
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-1.5">Reason for the action</h3>
                  <p className="text-[13.5px] leading-relaxed">{r.reason}</p>
                </section>
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-2">Relevant evidence</h3>
                  <ul className="space-y-2">
                    {r.evidence.map((e) => (
                      <li key={e.label} className="flex items-start justify-between gap-3 rounded-xl bg-white/[0.025] ring-1 ring-inset ring-line px-3 py-2.5">
                        <span><span className="block text-[13px] font-medium">{e.label}</span><span className="block text-[12.5px] text-muted">{e.detail}</span></span>
                        <Tag tone={evTone[e.status]} className="capitalize">{e.status}</Tag>
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-1.5">Applicable policy</h3>
                  <button onClick={() => go('policies', r.policyId)} className="text-left rounded-xl bg-white/[0.025] ring-1 ring-inset ring-line px-3 py-2.5 w-full hover:ring-accent/40">
                    <span className="block text-[13px] font-medium">{pol?.name} <span className="text-muted font-normal">· {r.policyId} v{pol?.version}</span></span>
                    <span className="block text-[12.5px] text-muted">{pol?.summary}</span>
                  </button>
                  {r.linkedAlert && <p className="text-[12.5px] text-muted mt-2">Linked alert: <button className="text-accent-2 hover:underline" onClick={() => go('security', r.linkedAlert)}>{r.linkedAlert}</button></p>}
                </section>
              </div>
              <div className="p-6 space-y-5">
                <section>
                  <h3 className="text-[12.5px] font-medium text-muted mb-2">Potential consequences</h3>
                  <div className="space-y-2">
                    <div className="rounded-xl bg-ok/[0.05] ring-1 ring-inset ring-ok/20 px-3 py-2.5"><p className="text-[12px] font-medium text-ok">If approved</p><p className="text-[13px] mt-0.5">{r.consequences.ifApproved}</p></div>
                    <div className="rounded-xl bg-crit/[0.05] ring-1 ring-inset ring-crit/20 px-3 py-2.5"><p className="text-[12px] font-medium text-crit">If rejected</p><p className="text-[13px] mt-0.5">{r.consequences.ifRejected}</p></div>
                  </div>
                </section>

                {r.state === 'pending' ? (
                  <section className="rounded-2xl bg-white/[0.03] ring-1 ring-inset ring-line-strong p-4">
                    <h3 className="text-[13.5px] font-semibold">Record your decision</h3>
                    {!authorised && (
                      <p className="text-[12.5px] text-warn mt-1.5 flex gap-1.5"><Icon name="lock" size={14} className="mt-0.5 shrink-0" />
                        <span>As {me.title} you are not the authorised decision-maker for this request. You can escalate or request information.{' '}
                          <button className="underline" onClick={() => dispatch({ type: 'role', role: r.decisionMaker })}>Act as {roles[r.decisionMaker].title} (demo)</button></span>
                      </p>
                    )}
                    <label className="block mt-3">
                      <span className="text-[12.5px] text-muted">Rationale {state.settings.requireRationale && '(required)'}</span>
                      <textarea rows={3} value={rationale} onChange={(e) => setRationale(e.target.value)} placeholder="The grounds for your decision, in your own words"
                        className="mt-1 w-full rounded-lg bg-white/[0.04] p-3 text-[14px] ring-1 ring-inset ring-line focus:ring-accent/60 outline-none" />
                    </label>
                    {r.rightsAffecting && authorised && (
                      <label className="flex items-start gap-2 mt-2 text-[12.5px] text-muted cursor-pointer">
                        <input type="checkbox" checked={attest} onChange={(e) => setAttest(e.target.checked)} className="accent-[#A78BFA] h-4 w-4 mt-0.5" />
                        I have reviewed the evidence myself, not only the agent’s recommendation.
                      </label>
                    )}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button tone="primary" icon="check" disabled={!authorised || needsText || (r.rightsAffecting && !attest)} onClick={() => decide('approved')}>Approve</Button>
                      <Button tone="danger" icon="x" disabled={!authorised || needsText} onClick={() => decide('rejected')}>Reject</Button>
                      <Button tone="warn" icon="escalate" disabled={!canEscalate || needsText} onClick={() => decide('escalated')}>Escalate</Button>
                      <Button icon="question" disabled={!canEscalate || needsText} onClick={() => decide('info-requested')}>Request information</Button>
                    </div>
                    <div className="mt-3 pt-3 border-t border-line flex items-center justify-between gap-3">
                      <p className="text-[12px] text-muted">Stop this agent from taking further actions:</p>
                      <SuspendControl agentId={r.agentId} refId={r.id} size="sm" />
                    </div>
                  </section>
                ) : (
                  <Notice tone="accent" icon="check" title="Decision recorded">
                    This request is closed. The decision appears in the intervention log and the audit record for {r.caseRef}.
                    <div className="mt-2"><Button size="sm" icon="audit" onClick={() => go('audit')}>Open intervention log</Button></div>
                  </Notice>
                )}
              </div>
            </div>
          </Card>
        ) : <Card><Empty icon="oversight" title="Select a request" /></Card>}
      </div>
    </div>
  );
}
