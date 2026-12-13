import type { RoleId } from '../types';
import { useStore, type Settings } from '../state/store';
import { roles, workspaces, provider, institution } from '../data/meta';
import { cx } from '../lib/util';
import { Button, Card, CardHeader, KV, Notice, PageHeader } from '../components/ui/primitives';

function Toggle({ k, label, desc }: { k: keyof Settings; label: string; desc: string }) {
  const { state, dispatch } = useStore();
  const on = state.settings[k];
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 border-b border-line last:border-0">
      <div><p className="text-[13.5px] font-medium">{label}</p><p className="text-[12.5px] text-muted mt-0.5">{desc}</p></div>
      <button role="switch" aria-checked={on} aria-label={label} onClick={() => dispatch({ type: 'settings', patch: { [k]: !on } })}
        className={cx('relative h-6 w-11 shrink-0 rounded-full transition-colors', on ? 'bg-accent' : 'bg-white/[0.12]')}>
        <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', on ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </button>
    </div>
  );
}

export function SettingsView() {
  const { state, dispatch } = useStore();
  const me = roles[state.role];
  const ws = workspaces.find((w) => w.id === state.workspace)!;
  return (
    <div>
      <PageHeader eyebrow="Settings" title="Operator and workspace settings" description="Preferences apply to this browser session only. Nothing is sent anywhere." />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <Card>
          <CardHeader title="Operator profile" icon="user" />
          <div className="px-5 pb-5">
            <dl>
              <KV k="Name">{me.person}</KV>
              <KV k="Role">{me.title}</KV>
              <KV k="Mandate">{me.mandate}</KV>
            </dl>
            <p className="text-[12.5px] text-muted mt-4 mb-2">Demonstration role</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(roles) as RoleId[]).map((r) => (
                <button key={r} onClick={() => dispatch({ type: 'role', role: r })} aria-pressed={state.role === r}
                  className={cx('rounded-xl px-3 py-2.5 text-left ring-1 ring-inset', state.role === r ? 'ring-accent bg-surface-2/70' : 'ring-line hover:ring-accent/40')}>
                  <span className="block text-[13px] font-medium">{roles[r].title}</span>
                  <span className="block text-[11.5px] text-muted">{roles[r].person}</span>
                </button>
              ))}
            </div>
            <p className="text-[12px] text-faint mt-3">In a real deployment roles come from the institution’s identity and access management, not from a switch.</p>
          </div>
        </Card>
        <Card>
          <CardHeader title="Workspace" icon="building" />
          <div className="px-5 pb-5">
            <dl>
              <KV k="Institution">{institution.name} <span className="text-muted">({institution.note})</span></KV>
              <KV k="Workspace">{ws.name}</KV>
              <KV k="Unit">{institution.unit}</KV>
              <KV k="AI system provider">{provider.name} <span className="text-muted">({provider.note})</span></KV>
              <KV k="Connected systems">None. All data is local and synthetic.</KV>
            </dl>
          </div>
        </Card>
        <Card>
          <CardHeader title="Notifications and decisions" icon="bell" />
          <div className="px-5 pb-2">
            <Toggle k="notifyCritical" label="Critical alerts" desc="Show critical alerts in the notification centre." />
            <Toggle k="notifyApprovals" label="Approval requests" desc="Notify when an action needs a decision from your role." />
            <Toggle k="requireRationale" label="Require a written rationale" desc="Decisions, escalations, suspensions and resolutions need a note before they are recorded." />
          </div>
        </Card>
        <Card>
          <CardHeader title="Display and accessibility" icon="eye" />
          <div className="px-5 pb-2">
            <Toggle k="liveFeed" label="Simulated live activity" desc="Add a synthetic event to the activity feed every few seconds." />
            <Toggle k="reduceMotion" label="Reduce motion" desc="Stop animated flows and transitions. System preference is also respected." />
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="About this prototype" icon="info" />
          <div className="px-5 pb-5 space-y-4">
            <Notice tone="warn" title="Demonstration environment">
              CIVIC CONTROL uses synthetic demonstration data, connects to no real public-sector systems, processes no citizen information, simulates every security event and does not determine legal liability.
            </Notice>
            <div className="flex flex-wrap items-center gap-3">
              <Button tone="danger" icon="rewind" onClick={() => dispatch({ type: 'reset' })}>Reset demonstration data</Button>
              <span className="text-[12.5px] text-muted">Restores all agents, alerts, approvals and logs to their initial state.</span>
            </div>
            <p className="text-[12px] text-faint">Concept, research and design: Mariana Beselga · © 2026 · All rights reserved · Version 0.1.0</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
