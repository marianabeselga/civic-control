import { useState } from 'react';
import { cx } from '../../lib/util';
import { Icon, type IconName } from '../ui/Icon';
import { Tag } from '../ui/primitives';
import { useStore } from '../../state/store';

interface Actor {
  id: string;
  tier: string;
  name: string;
  note: string;
  icon: IconName;
  authority: string;
  responsibilities: string[];
  controls: string[];
  evidence: string[];
}

// Responsibility mapping. Describes roles, authority and control points.
// It deliberately makes no determination of legal liability.
const actors: Actor[] = [
  {
    id: 'provider', tier: 'AI system provider', name: 'Aster Model Systems', note: 'Fictional provider', icon: 'cpu',
    authority: 'Supplies the foundation model and agent runtime under contract. No authority over individual cases.',
    responsibilities: ['Model and system documentation', 'Security updates and vulnerability disclosure', 'Incident notification as agreed in contract'],
    controls: ['Model version pinning', 'Provider incident reports', 'Contractual change notice'],
    evidence: ['Model version identifier on each action', 'Provider status feed (simulated)'],
  },
  {
    id: 'institution', tier: 'Deploying institution', name: 'Municipality of Valemont · Social Services', note: 'Fictional institution', icon: 'building',
    authority: 'Decides to deploy agents, defines their purpose and remains responsible for the public service.',
    responsibilities: ['Lawful basis and purpose of processing', 'Decision-making procedures for citizens', 'Oversight arrangements and resourcing'],
    controls: ['Deployment approval', 'Policy framework sign-off', 'Suspension of the whole workflow'],
    evidence: ['Deployment record DEP-2026-07', 'Approved policy set (versioned)'],
  },
  {
    id: 'owner', tier: 'Institutional owner', name: 'Head of Digital Services · S. Okafor', note: 'System owner', icon: 'key',
    authority: 'Accountable for configuration of the agent system and for granting standing permissions.',
    responsibilities: ['Granting and reviewing agent permissions', 'Accepting residual risks', 'Commissioning reviews after incidents'],
    controls: ['Permission grants (POL-TAP-03)', 'Risk acceptance register', 'Change approval'],
    evidence: ['Permission grant log with signatory', 'Configuration snapshots'],
  },
  {
    id: 'team', tier: 'Responsible operational team', name: 'Case Operations · Benefits Policy Unit · Governance lead', note: 'Day-to-day operation', icon: 'users',
    authority: 'Runs the workflow, configures policies within the owner’s mandate and monitors agents.',
    responsibilities: ['Policy configuration and versioning', 'Monitoring and first response to alerts', 'Maintaining escalation routes'],
    controls: ['Policy editor', 'Alert triage', 'Escalation to Governance lead'],
    evidence: ['Policy version history', 'Alert handling records'],
  },
  {
    id: 'operator', tier: 'Authorised human operator', name: 'Operations supervisor · Eligibility officer', note: 'R. Almeida · J. Ferreira', icon: 'gavel',
    authority: 'Takes decisions within a delegated mandate: operational approvals (supervisor) and benefit decisions (eligibility officer).',
    responsibilities: ['Reviewing evidence before deciding', 'Recording rationale', 'Suspending agents when needed'],
    controls: ['Approval queue', 'Suspend / reinstate', 'Override routing'],
    evidence: ['Intervention log entries with role, time and rationale'],
  },
  {
    id: 'agents', tier: 'Agents and sub-agents', name: '6 agents · 1 sub-agent', note: 'Public Service Case Management', icon: 'orchestration',
    authority: 'None of their own. Agents act only through permissions granted to them and within autonomy limits.',
    responsibilities: ['Executing scoped tasks', 'Requesting approval where policy requires it', 'Reporting their actions (self-reports are not independent evidence)'],
    controls: ['Tool proxy allowlists', 'Gateway route checks', 'Autonomy levels'],
    evidence: ['Action records', 'Tool and data access logs', 'Denied requests'],
  },
];

const links = ['contracts with', 'owns and configures', 'delegates operation to', 'authorises', 'supervises'];

export function ResponsibilityMap() {
  const [sel, setSel] = useState('owner');
  const { state } = useStore();
  const a = actors.find((x) => x.id === sel)!;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] gap-6">
      <ol className="flex flex-col items-stretch" aria-label="Responsibility chain">
        {actors.map((x, i) => (
          <li key={x.id} className="flex flex-col items-center">
            <button onClick={() => setSel(x.id)} aria-pressed={sel === x.id}
              className={cx('w-full max-w-xl flex items-center gap-4 rounded-2xl px-4 py-3 text-left ring-1 ring-inset transition-all',
                sel === x.id ? 'bg-surface-2/80 ring-accent shadow-[0_0_0_5px_rgb(167_139_250/0.1)]' : 'bg-white/[0.025] ring-line-strong hover:ring-accent/40')}>
              <span className={cx('grid place-items-center h-10 w-10 shrink-0 rounded-xl', sel === x.id ? 'bg-accent/25 text-accent-2' : 'bg-white/[0.05] text-muted')}><Icon name={x.icon} size={19} /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-[11.5px] text-muted">{x.tier}</span>
                <span className="block text-[14px] font-semibold truncate">{x.name}</span>
              </span>
              <span className="text-[11.5px] text-faint text-right hidden sm:block">{x.note}</span>
            </button>
            {i < actors.length - 1 && (
              <div className="flex flex-col items-center py-1" aria-hidden="true">
                <span className="h-3 w-px bg-line-strong" />
                <span className="text-[11px] text-faint px-2">{links[i]}</span>
                <span className="h-3 w-px bg-line-strong" />
                <Icon name="chevronDown" size={12} className="text-faint -mt-1" />
              </div>
            )}
          </li>
        ))}
        <li className="flex flex-wrap justify-center gap-1.5 mt-3 max-w-xl self-center">
          {state.agents.map((g) => <Tag key={g.id} tone={g.status === 'suspended' ? 'crit' : g.status === 'flagged' ? 'warn' : 'default'}>{g.name.replace(' Agent', '')}</Tag>)}
          <Tag tone="accent">OCR sub-agent</Tag>
        </li>
      </ol>
      <aside className="rounded-2xl bg-white/[0.025] ring-1 ring-inset ring-line p-5 self-start lg:sticky lg:top-[84px]" aria-live="polite">
        <p className="text-[12px] text-muted">{a.tier}</p>
        <h3 className="text-[17px] font-semibold mt-0.5">{a.name}</h3>
        <div className="mt-4 space-y-4 text-[13px]">
          <section><h4 className="text-[12px] font-medium text-accent-2 mb-1">Authority</h4><p className="leading-relaxed">{a.authority}</p></section>
          <section><h4 className="text-[12px] font-medium text-accent-2 mb-1">Responsibilities</h4><ul className="space-y-1">{a.responsibilities.map((r) => <li key={r} className="flex gap-2"><span className="mt-2 h-1 w-1 rounded-full bg-muted shrink-0" />{r}</li>)}</ul></section>
          <section><h4 className="text-[12px] font-medium text-accent-2 mb-1">Control points</h4><div className="flex flex-wrap gap-1.5">{a.controls.map((c) => <Tag key={c}>{c}</Tag>)}</div></section>
          <section><h4 className="text-[12px] font-medium text-accent-2 mb-1">Evidence held</h4><ul className="space-y-1 text-muted">{a.evidence.map((r) => <li key={r}>{r}</li>)}</ul></section>
        </div>
        <p className="mt-5 pt-4 border-t border-line text-[12px] text-muted leading-relaxed">
          This map records roles, authority and control points. It does not assign legal liability to any actor.
        </p>
      </aside>
    </div>
  );
}
