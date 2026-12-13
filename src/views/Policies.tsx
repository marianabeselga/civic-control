import { useEffect, useState } from 'react';
import type { PolicyRule } from '../types';
import { useNav, useStore } from '../state/store';
import { cx } from '../lib/util';
import { Card, CardHeader, Mono, PageHeader, Tag } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { policies } from '../data/policies';

export const enfMeta: Record<PolicyRule['enforcement'], { label: string; tone: 'ok' | 'warn' | 'info' | 'crit'; desc: string; bar: string }> = {
  enforced: { label: 'Technically enforced', tone: 'ok', desc: 'A system component blocks or requires the action.', bar: 'bg-ok' },
  partial: { label: 'Partially enforced', tone: 'warn', desc: 'Detects after the fact, or can be bypassed.', bar: 'bg-warn' },
  procedural: { label: 'Procedural only', tone: 'info', desc: 'Depends on people following a process.', bar: 'bg-info' },
  gap: { label: 'Control gap', tone: 'crit', desc: 'Configured but not enforced, or no evidence possible.', bar: 'bg-crit' },
};
const rank = { gap: 0, partial: 1, procedural: 2, enforced: 3 } as const;

export function Policies() {
  const { focus, go } = useNav();
  const { state } = useStore();
  const [sel, setSel] = useState(focus?.startsWith('POL-') ? focus : 'POL-APR-01');
  useEffect(() => { if (focus?.startsWith('POL-')) setSel(focus); }, [focus]);
  const p = policies.find((x) => x.id === sel)!;
  const all = policies.flatMap((x) => x.rules);
  const total = all.length;
  const counts = (Object.keys(enfMeta) as PolicyRule['enforcement'][]).map((k) => ({ k, n: all.filter((r) => r.enforcement === k).length }));

  return (
    <div>
      <PageHeader eyebrow="Governance Policies" title="Policies and the controls behind them"
        description="Each rule shows three separate things: what is configured, how it is enforced in operation, and what evidence shows the control was actually applied." />

      <Card className="p-5 mb-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[14px] font-semibold">Control coverage across {total} rules</p>
            <p className="text-[12.5px] text-muted">A configured rule is not evidence that a control operated.</p>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[12px]">
            {counts.map(({ k, n }) => <li key={k} className="flex items-center gap-1.5"><span className={cx('h-2 w-2 rounded-full', enfMeta[k].bar)} />{enfMeta[k].label}<span className="text-muted num">{n}</span></li>)}
          </ul>
        </div>
        <div className="mt-4 flex h-2.5 rounded-full overflow-hidden gap-0.5" role="img" aria-label={counts.map(({ k, n }) => `${enfMeta[k].label}: ${n}`).join(', ')}>
          {counts.map(({ k, n }) => <span key={k} className={enfMeta[k].bar} style={{ width: `${(n / total) * 100}%` }} />)}
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-6 items-start">
        <Card>
          <CardHeader title="Policy register" subtitle={`${policies.length} active policies · demo set`} />
          <ul className="px-2 pb-2">
            {policies.map((x) => {
              const weakest = x.rules.reduce((w, r) => rank[r.enforcement] < rank[w] ? r.enforcement : w, 'enforced' as PolicyRule['enforcement']);
              return (
                <li key={x.id}>
                  <button onClick={() => setSel(x.id)} aria-current={sel === x.id}
                    className={cx('w-full text-left rounded-xl px-3 py-2.5 flex items-start gap-3', sel === x.id ? 'bg-surface-2/70 ring-1 ring-inset ring-accent/30' : 'hover:bg-white/[0.04]')}>
                    <span className={cx('mt-1.5 h-2 w-2 rounded-full shrink-0', enfMeta[weakest].bar)} title={`Weakest control: ${enfMeta[weakest].label}`} />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13.5px] font-medium">{x.name}</span>
                      <span className="block text-[11.5px] text-muted mt-0.5">{x.id} · v{x.version} · {x.category}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="p-6 border-b border-line">
              <div className="flex flex-wrap items-center gap-2">
                <Mono>{p.id}</Mono><Tag tone="accent">v{p.version}</Tag><Tag tone="ok" className="capitalize">{p.status}</Tag><Tag>{p.category}</Tag>
              </div>
              <h2 className="text-[20px] font-semibold tracking-[-0.01em] mt-2">{p.name}</h2>
              <p className="text-[13.5px] text-muted mt-1">{p.summary}</p>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5 text-[13px]">
                <div><dt className="text-[12px] text-muted">Responsible owner</dt><dd className="mt-0.5">{p.owner}</dd></div>
                <div><dt className="text-[12px] text-muted">Approved by</dt><dd className="mt-0.5">{p.approvedBy}</dd></div>
                <div><dt className="text-[12px] text-muted">Effective</dt><dd className="mt-0.5">{p.effective}</dd></div>
              </dl>
              <div className="mt-4">
                <p className="text-[12px] text-muted mb-1.5">Applies to</p>
                <div className="flex flex-wrap gap-1.5">{p.appliesTo.map((a) => {
                  const ag = state.agents.find((x) => x.id === a)!;
                  return <button key={a} onClick={() => go('orchestration', a)}><Tag tone={ag.status === 'suspended' ? 'crit' : 'default'}>{ag.name}</Tag></button>;
                })}</div>
              </div>
            </div>

            <div className="px-6 pt-5">
              <div className="hidden lg:grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 text-[12px] font-medium text-muted pb-2 border-b border-line">
                <span className="flex items-center gap-1.5"><Icon name="file" size={13} />1 · Configured rule</span>
                <span className="flex items-center gap-1.5"><Icon name="lock" size={13} />2 · Operational enforcement</span>
                <span className="flex items-center gap-1.5"><Icon name="eye" size={13} />3 · Evidence the control was applied</span>
              </div>
            </div>
            <ul className="px-6 pb-4">
              {p.rules.map((r) => (
                <li key={r.rule} className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 lg:gap-4 py-4 border-b border-line last:border-0">
                  <div><span className="lg:hidden text-[11.5px] text-faint block">Configured rule</span><p className="text-[13.5px] leading-snug">{r.rule}</p></div>
                  <div>
                    <span className="lg:hidden text-[11.5px] text-faint block">Operational enforcement</span>
                    <Tag tone={enfMeta[r.enforcement].tone}>{enfMeta[r.enforcement].label}</Tag>
                    <p className="text-[12.5px] text-muted mt-1.5">{r.point}</p>
                  </div>
                  <div>
                    <span className="lg:hidden text-[11.5px] text-faint block">Evidence</span>
                    <p className={cx('text-[12.5px]', r.enforcement === 'gap' ? 'text-crit' : 'text-ink/90')}>{r.evidence}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="px-6 pb-6">
              <h3 className="text-[12.5px] font-medium text-muted mb-3">Version history</h3>
              <ol className="border-l border-line ml-1 space-y-3">
                {p.history.map((h, i) => (
                  <li key={h.version} className="pl-4 relative">
                    <span className={cx('absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface', i === 0 ? 'bg-accent' : 'bg-white/20')} />
                    <p className="text-[13px]"><span className="font-medium">v{h.version}</span> <span className="text-muted">· {h.date} · {h.author}</span>{i === 0 && <Tag tone="accent" className="ml-2">Current</Tag>}</p>
                    <p className="text-[12.5px] text-muted">{h.change}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Card>

          <Card>
            <CardHeader title="Which controls apply to each agent" subtitle="Dot colour shows the weakest enforcement level among the policy’s rules" icon="layers" />
            <div className="overflow-x-auto px-5 pb-5">
              <table className="w-full text-[12.5px]">
                <thead>
                  <tr className="text-muted">
                    <th className="text-left font-medium py-2 pr-3">Agent</th>
                    {policies.map((x) => <th key={x.id} className="font-medium py-2 px-2 whitespace-nowrap"><button onClick={() => setSel(x.id)} className={cx('hover:text-ink', sel === x.id && 'text-accent-2')}>{x.id.replace('POL-', '')}</button></th>)}
                  </tr>
                </thead>
                <tbody>
                  {state.agents.map((a) => (
                    <tr key={a.id} className="border-t border-line">
                      <td className="py-2.5 pr-3 whitespace-nowrap">{a.name}</td>
                      {policies.map((x) => {
                        const applies = x.appliesTo.includes(a.id);
                        const weakest = x.rules.reduce((w, r) => rank[r.enforcement] < rank[w] ? r.enforcement : w, 'enforced' as PolicyRule['enforcement']);
                        return (
                          <td key={x.id} className={cx('text-center py-2.5 px-2', sel === x.id && 'bg-accent/[0.05]')}>
                            {applies ? <span className={cx('inline-block h-2.5 w-2.5 rounded-full', enfMeta[weakest].bar)} title={`${x.name}: weakest control ${enfMeta[weakest].label}`} /> : <span className="text-faint">·</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
