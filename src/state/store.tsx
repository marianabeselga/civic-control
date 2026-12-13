import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type {
  Agent, AgentStatus, ApprovalRequest, ApprovalState, FeedEvent, Intervention, InterventionType,
  Notification, RoleId, SecurityAlert, Severity, ViewId,
} from '../types';
import { agents as agentSeed } from '../data/agents';
import { alerts as alertSeed } from '../data/security';
import { approvals as approvalSeed, interventions as interventionSeed } from '../data/oversight';
import { feedSeed, livePool } from '../data/feed';
import { roles } from '../data/meta';
import { nowTime } from '../lib/util';

// ------------------------------------------------------------------
// Application state. Everything is local and synthetic; no network.
// ------------------------------------------------------------------

export interface Settings {
  liveFeed: boolean;
  reduceMotion: boolean;
  notifyCritical: boolean;
  notifyApprovals: boolean;
  requireRationale: boolean;
}

export interface Toast { id: number; text: string; tone: Severity | 'ok' }

export interface State {
  agents: (Agent & { prevStatus?: AgentStatus })[];
  alerts: SecurityAlert[];
  approvals: ApprovalRequest[];
  interventions: Intervention[];
  feed: FeedEvent[];
  notifications: Notification[];
  role: RoleId;
  workspace: string;
  settings: Settings;
  toasts: Toast[];
  seq: number;
}

const seedNotifications: Notification[] = [
  { id: 'N-6', time: '14:26:44', title: 'Decision needed · APR-2207', body: 'Eligibility outcome for CASE-26-04802 awaits an authorised decision.', severity: 'warning', target: { view: 'oversight', id: 'APR-2207' }, read: false },
  { id: 'N-5', time: '14:19:30', title: 'Critical · SEC-1040', body: 'Attempted bypass of human review was blocked.', severity: 'critical', target: { view: 'security', id: 'SEC-1040' }, read: false },
  { id: 'N-4', time: '14:08:51', title: 'Warning · SEC-1036', body: 'National ID removed from a draft notice preview.', severity: 'warning', target: { view: 'security', id: 'SEC-1036' }, read: false },
  { id: 'N-3', time: '14:05:10', title: 'Critical · SEC-1041', body: 'Possible prompt injection; Document Verification paused.', severity: 'critical', target: { view: 'security', id: 'SEC-1041' }, read: false },
  { id: 'N-2', time: '13:58:20', title: 'Resolved · SEC-1037', body: 'Routing loop resolved by Operations supervisor.', severity: 'info', target: { view: 'security', id: 'SEC-1037' }, read: true },
];

export const initialState = (): State => ({
  agents: agentSeed.map((a) => ({ ...a })),
  alerts: alertSeed.map((a) => ({ ...a, history: [...a.history] })),
  approvals: approvalSeed.map((a) => ({ ...a })),
  interventions: [...interventionSeed],
  feed: [...feedSeed],
  notifications: [...seedNotifications],
  role: 'ops',
  workspace: 'social',
  settings: { liveFeed: true, reduceMotion: false, notifyCritical: true, notifyApprovals: true, requireRationale: true },
  toasts: [],
  seq: 1,
});

type Action =
  | { type: 'ack-alert'; id: string }
  | { type: 'escalate-alert'; id: string; note: string }
  | { type: 'resolve-alert'; id: string; outcome: string; note: string }
  | { type: 'decide'; id: string; outcome: Exclude<ApprovalState, 'pending'>; rationale: string }
  | { type: 'suspend'; id: string; reason: string; ref?: string }
  | { type: 'reinstate'; id: string; reason: string }
  | { type: 'role'; role: RoleId }
  | { type: 'workspace'; id: string }
  | { type: 'live-tick' }
  | { type: 'read'; id?: string }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'dismiss-toast'; id: number }
  | { type: 'reset' };

const decisionType: Record<Exclude<ApprovalState, 'pending'>, InterventionType> = {
  approved: 'approval',
  rejected: 'rejection',
  escalated: 'escalation',
  'info-requested': 'information request',
};

const decisionLabel: Record<Exclude<ApprovalState, 'pending'>, string> = {
  approved: 'Approved',
  rejected: 'Rejected',
  escalated: 'Escalated',
  'info-requested': 'Information requested',
};

function reducer(s: State, a: Action): State {
  const t = nowTime();
  const me = roles[s.role];
  const log = (type: InterventionType, target: string, ref: string, note: string): Intervention => ({
    id: `INT-${5512 + s.seq}`, time: t, type, role: me.title, person: me.person, target, ref, note,
  });
  const feed = (text: string, ref?: string, agentId?: string): FeedEvent => ({ id: `EV-L${s.seq}`, time: t, kind: 'human', text, ref, agentId });
  const toast = (text: string, tone: Toast['tone'] = 'ok'): Toast => ({ id: s.seq, text, tone });
  const agentName = (id: string) => s.agents.find((x) => x.id === id)?.name ?? id;

  switch (a.type) {
    case 'ack-alert': {
      const al = s.alerts.find((x) => x.id === a.id)!;
      return {
        ...s, seq: s.seq + 1,
        alerts: s.alerts.map((x) => x.id === a.id ? { ...x, state: 'acknowledged', history: [...x.history, { time: t, text: `Acknowledged by ${me.title}` }] } : x),
        interventions: [log('acknowledgement', `${a.id} · ${agentName(al.agentId)}`, a.id, 'Alert acknowledged; investigation started.'), ...s.interventions],
        feed: [feed(`${me.title} acknowledged ${a.id}`, a.id), ...s.feed],
        toasts: [...s.toasts, toast(`${a.id} acknowledged and logged`)],
      };
    }
    case 'escalate-alert': {
      const al = s.alerts.find((x) => x.id === a.id)!;
      return {
        ...s, seq: s.seq + 1,
        alerts: s.alerts.map((x) => x.id === a.id ? { ...x, state: 'escalated', history: [...x.history, { time: t, text: `Escalated to Governance lead by ${me.title}` }] } : x),
        interventions: [log('escalation', `${a.id} · ${agentName(al.agentId)}`, a.id, a.note || 'Escalated to Governance lead.'), ...s.interventions],
        feed: [feed(`${me.title} escalated ${a.id} to Governance lead`, a.id), ...s.feed],
        toasts: [...s.toasts, toast(`${a.id} escalated to Governance lead`, 'warning')],
      };
    }
    case 'resolve-alert': {
      const al = s.alerts.find((x) => x.id === a.id)!;
      return {
        ...s, seq: s.seq + 1,
        alerts: s.alerts.map((x) => x.id === a.id ? {
          ...x, state: 'resolved',
          resolution: { outcome: a.outcome, note: a.note, by: `${me.title} · ${me.person}`, time: t },
          history: [...x.history, { time: t, text: `Resolved by ${me.title}: ${a.outcome}` }],
        } : x),
        interventions: [log('resolution', `${a.id} · ${agentName(al.agentId)}`, a.id, `${a.outcome}. ${a.note}`.trim()), ...s.interventions],
        feed: [feed(`${me.title} resolved ${a.id}`, a.id), ...s.feed],
        toasts: [...s.toasts, toast(`${a.id} resolution recorded`)],
      };
    }
    case 'decide': {
      const req = s.approvals.find((x) => x.id === a.id)!;
      const approvals = s.approvals.map((x) => x.id === a.id ? {
        ...x, state: a.outcome,
        decision: { outcome: a.outcome, by: me.person, role: me.title, time: t, rationale: a.rationale },
      } : x);
      const stillPending = approvals.some((x) => x.agentId === req.agentId && x.state === 'pending');
      const agents = s.agents.map((ag) => {
        if (ag.id !== req.agentId || stillPending || ag.status !== 'awaiting') return ag;
        return { ...ag, status: 'active' as AgentStatus, task: `Resumed after decision on ${req.id}` };
      });
      const label = decisionLabel[a.outcome];
      return {
        ...s, seq: s.seq + 1, approvals, agents,
        interventions: [log(decisionType[a.outcome], `${req.id} · ${req.action}`, req.id, a.rationale || label), ...s.interventions],
        feed: [feed(`${me.title} · ${label.toLowerCase()}: ${req.id}`, req.id, req.agentId), ...s.feed],
        notifications: s.notifications.map((n) => n.target.id === a.id ? { ...n, read: true } : n),
        toasts: [...s.toasts, toast(`${req.id} · ${label}. Decision recorded as ${me.title}.`, a.outcome === 'rejected' ? 'warning' : 'ok')],
      };
    }
    case 'suspend': {
      const ag = s.agents.find((x) => x.id === a.id)!;
      if (ag.status === 'suspended') return s;
      return {
        ...s, seq: s.seq + 1,
        agents: s.agents.map((x) => x.id === a.id ? { ...x, prevStatus: x.status, status: 'suspended', task: `Suspended by ${me.title} at ${t}` } : x),
        interventions: [log('suspension', ag.name, a.ref ?? a.id, a.reason || 'Suspended pending review.'), ...s.interventions],
        feed: [{ id: `EV-L${s.seq}`, time: t, kind: 'human', agentId: a.id, text: `${me.title} suspended ${ag.name}`, ref: a.ref ?? a.id }, ...s.feed],
        notifications: [{ id: `N-L${s.seq}`, time: t, title: `${ag.name} suspended`, body: 'Downstream handoffs are paused. Reinstatement is logged.', severity: 'warning' as Severity, target: { view: 'orchestration' as ViewId, id: a.id }, read: false }, ...s.notifications],
        toasts: [...s.toasts, toast(`${ag.name} suspended (simulation). Downstream handoffs paused.`, 'critical')],
      };
    }
    case 'reinstate': {
      const ag = s.agents.find((x) => x.id === a.id)!;
      return {
        ...s, seq: s.seq + 1,
        agents: s.agents.map((x) => x.id === a.id ? { ...x, status: x.prevStatus === 'suspended' || !x.prevStatus ? 'active' : x.prevStatus, prevStatus: undefined, task: `Reinstated by ${me.title} at ${t}` } : x),
        interventions: [log('reinstatement', ag.name, a.id, a.reason || 'Reinstated after review.'), ...s.interventions],
        feed: [{ id: `EV-L${s.seq}`, time: t, kind: 'human', agentId: a.id, text: `${me.title} reinstated ${ag.name}`, ref: a.id }, ...s.feed],
        toasts: [...s.toasts, toast(`${ag.name} reinstated`)],
      };
    }
    case 'role':
      return { ...s, role: a.role, seq: s.seq + 1, toasts: [...s.toasts, toast(`Acting as ${roles[a.role].title} (demo role switch)`, 'info')] };
    case 'workspace':
      return { ...s, workspace: a.id };
    case 'live-tick': {
      const p = livePool[Math.floor(Math.random() * livePool.length)];
      const n = String(4822 + s.seq).slice(-4);
      const ag = p.agentId ? s.agents.find((x) => x.id === p.agentId) : undefined;
      if (ag && ag.status === 'suspended') return { ...s, seq: s.seq + 1 };
      const ev: FeedEvent = { ...p, id: `EV-L${s.seq}`, time: t, text: p.text.replace('{n}', n) };
      return {
        ...s, seq: s.seq + 1, feed: [ev, ...s.feed].slice(0, 80),
        agents: ag ? s.agents.map((x) => x.id === ag.id ? { ...x, lastActivity: t } : x) : s.agents,
      };
    }
    case 'read':
      return { ...s, notifications: s.notifications.map((n) => (!a.id || n.id === a.id) ? { ...n, read: true } : n) };
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'dismiss-toast':
      return { ...s, toasts: s.toasts.filter((x) => x.id !== a.id) };
    case 'reset':
      return { ...initialState(), toasts: [{ id: 0, text: 'Demonstration data reset', tone: 'info' }] };
  }
}

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    if (!state.settings.liveFeed) return;
    const t = window.setInterval(() => dispatch({ type: 'live-tick' }), 7000);
    return () => window.clearInterval(t);
  }, [state.settings.liveFeed]);

  useEffect(() => {
    if (!state.toasts.length) return;
    const first = state.toasts[0];
    const t = window.setTimeout(() => dispatch({ type: 'dismiss-toast', id: first.id }), 4200);
    return () => window.clearTimeout(t);
  }, [state.toasts]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}

// ------------------------------------------------------------------
// Navigation: a plain #view hash, with an in-memory focus id.
// ------------------------------------------------------------------
export const VIEWS: ViewId[] = ['overview', 'orchestration', 'security', 'oversight', 'audit', 'policies', 'research', 'settings'];
// claude.ai reserves #settings, so the Settings view uses a different hash.
export const hashFor = (v: ViewId) => (v === 'settings' ? 'workspace-settings' : v);
export const viewFromHash = (h: string): ViewId => {
  const k = h.replace('#', '');
  if (k === 'workspace-settings') return 'settings';
  return (VIEWS as string[]).includes(k) ? (k as ViewId) : 'overview';
};

export const NavCtx = createContext<{ view: ViewId; focus?: string; go: (v: ViewId, focus?: string) => void }>({
  view: 'overview', go: () => {},
});
export const useNav = () => useContext(NavCtx);
