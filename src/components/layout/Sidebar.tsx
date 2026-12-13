import type { ViewId } from '../../types';
import { useNav, useStore } from '../../state/store';
import { cx } from '../../lib/util';
import { Icon, type IconName } from '../ui/Icon';

export const NAV: { id: ViewId; label: string; icon: IconName; group: 'ops' | 'gov' | 'meta' }[] = [
  { id: 'overview', label: 'Overview', icon: 'overview', group: 'ops' },
  { id: 'orchestration', label: 'Agent Orchestration', icon: 'orchestration', group: 'ops' },
  { id: 'security', label: 'Safety & Security', icon: 'shield', group: 'ops' },
  { id: 'oversight', label: 'Human Oversight', icon: 'oversight', group: 'ops' },
  { id: 'audit', label: 'Accountability & Audit', icon: 'audit', group: 'gov' },
  { id: 'policies', label: 'Governance Policies', icon: 'policies', group: 'gov' },
  { id: 'research', label: 'Research & Design', icon: 'research', group: 'meta' },
  { id: 'settings', label: 'Settings', icon: 'settings', group: 'meta' },
];

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" className="drop-shadow-[0_0_10px_rgb(167_139_250/0.55)]">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#C4B5FD" />
            <stop offset="1" stopColor="#7C5CE0" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="30" height="30" rx="9" fill="#30205B" stroke="rgb(196 181 253 / .35)" />
        <circle cx="16" cy="16" r="8.5" fill="none" stroke="url(#lg)" strokeWidth="2.2" strokeDasharray="40 14" strokeLinecap="round" transform="rotate(-50 16 16)" />
        <circle cx="16" cy="16" r="3" fill="#C4B5FD" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <p className="text-[13.5px] font-bold tracking-[0.14em] text-ink">CIVIC CONTROL</p>
          <p className="text-[11px] text-muted mt-1">Agent Oversight & Accountability</p>
        </div>
      )}
    </div>
  );
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { view, go } = useNav();
  const { state } = useStore();
  const openCritical = state.alerts.filter((a) => a.severity === 'critical' && a.state !== 'resolved').length;
  const pending = state.approvals.filter((a) => a.state === 'pending').length;
  const badges: Partial<Record<ViewId, { n: number; tone: string }>> = {
    security: openCritical ? { n: openCritical, tone: 'bg-crit/20 text-crit' } : undefined,
    oversight: pending ? { n: pending, tone: 'bg-accent/20 text-accent-2' } : undefined,
  };
  const groups = [
    { id: 'ops', label: 'Operations' },
    { id: 'gov', label: 'Governance' },
    { id: 'meta', label: 'Project' },
  ] as const;

  return (
    <>
      <div className={cx('fixed inset-0 z-30 bg-black/50 lg:hidden', open ? 'block' : 'hidden')} onClick={onClose} />
      <aside className={cx(
        'fixed z-40 inset-y-0 left-0 w-[256px] flex flex-col border-r border-line bg-[linear-gradient(180deg,#1a1430_0%,#120e22_45%,#0f0c1b_100%)] shadow-[inset_-1px_0_0_rgb(167_139_250/0.08)] transition-transform lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full',
      )} aria-label="Primary">
        <div className="px-5 pt-5 pb-6"><Logo /></div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {groups.map((g) => (
            <div key={g.id} className="mb-5">
              <p className="px-3 mb-1.5 text-[11.5px] font-medium text-faint">{g.label}</p>
              <ul className="space-y-0.5">
                {NAV.filter((n) => n.group === g.id).map((n) => {
                  const active = view === n.id;
                  const b = badges[n.id];
                  return (
                    <li key={n.id}>
                      <button onClick={() => { go(n.id); onClose(); }} aria-current={active ? 'page' : undefined}
                        className={cx('group relative w-full flex items-center gap-3 rounded-lg px-3 h-9 text-[13.5px] transition-colors',
                          active ? 'bg-[linear-gradient(90deg,rgb(167_139_250/0.24),rgb(124_92_224/0.08)_70%,transparent)] text-ink font-medium shadow-[inset_0_0_0_1px_rgb(196_181_253/0.12)]' : 'text-muted hover:text-ink hover:bg-white/[0.04]')}>
                        {active && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-gradient-to-b from-accent-2 to-accent glow-accent" />}
                        <Icon name={n.icon} size={17} className={active ? 'text-accent-2' : 'text-faint group-hover:text-muted'} />
                        <span className="flex-1 text-left">{n.label}</span>
                        {b && <span className={cx('min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold grid place-items-center num', b.tone)}>{b.n}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="m-3 rounded-xl bg-[linear-gradient(150deg,rgb(124_92_224/0.18),rgb(255_255_255/0.02)_60%)] ring-1 ring-inset ring-accent/20 p-3">
          <p className="text-[12px] font-medium text-ink">Demonstration environment</p>
          <p className="text-[11.5px] text-muted mt-1 leading-snug">Synthetic data only. No real systems or citizen records are connected. Detection events are simulated.</p>
          <p className="text-[11px] text-faint mt-2">By Mariana Beselga</p>
        </div>
      </aside>
    </>
  );
}
