// Domain model for CIVIC CONTROL. All records in this prototype are synthetic.

export type Severity = 'critical' | 'warning' | 'info';
export type AgentStatus = 'active' | 'awaiting' | 'flagged' | 'suspended' | 'idle';
export type RoleId = 'ops' | 'eligibility' | 'governance' | 'auditor';

export interface Role {
  id: RoleId;
  title: string;
  person: string;
  mandate: string;
}

export interface Permission {
  scope: string;
  access: 'read' | 'write' | 'execute';
  constraint?: string;
  grantedBy: string;
  policyId: string;
}

export interface AgentAction {
  time: string;
  text: string;
  outcome?: 'ok' | 'denied' | 'held' | 'flagged';
}

export interface Agent {
  id: string;
  name: string;
  purpose: string;
  status: AgentStatus;
  task: string;
  team: string;
  owner: string;
  autonomy: string;
  tools: { name: string; access: string }[];
  permissions: Permission[];
  dependsOn: string[];
  handsOffTo: string[];
  lastActivity: string;
  health: number;
  queue: number;
  policyIds: string[];
  subAgents?: { name: string; purpose: string }[];
  recentActions: AgentAction[];
  note?: string;
}

export type AlertState = 'open' | 'acknowledged' | 'escalated' | 'resolved';

export interface SecurityAlert {
  id: string;
  type: string;
  title: string;
  severity: Severity;
  agentId: string;
  description: string;
  time: string;
  impact: string;
  permissions: string[];
  recommended: string[];
  workflow: string;
  policyId: string;
  evidence: string[];
  state: AlertState;
  resolution?: { outcome: string; note: string; by: string; time: string };
  history: { time: string; text: string }[];
}

export type ApprovalState = 'pending' | 'approved' | 'rejected' | 'escalated' | 'info-requested';

export interface ApprovalRequest {
  id: string;
  agentId: string;
  action: string;
  caseRef: string;
  reason: string;
  recommendation: { summary: string; basis: string; caveat?: string };
  evidence: { label: string; detail: string; status: 'verified' | 'missing' | 'flagged' | 'info' }[];
  policyId: string;
  consequences: { ifApproved: string; ifRejected: string };
  decisionMaker: RoleId;
  rightsAffecting: boolean;
  requested: string;
  dueBy: string;
  risk: Severity;
  state: ApprovalState;
  linkedAlert?: string;
  decision?: { outcome: ApprovalState; by: string; role: string; time: string; rationale: string };
}

export type InterventionType =
  | 'approval' | 'rejection' | 'escalation' | 'override' | 'suspension' | 'reinstatement'
  | 'information request' | 'acknowledgement' | 'resolution';

export interface Intervention {
  id: string;
  time: string;
  type: InterventionType;
  role: string;
  person: string;
  target: string;
  ref: string;
  note: string;
}

export type FeedKind = 'agent' | 'handoff' | 'human' | 'system' | 'security';

export interface FeedEvent {
  id: string;
  time: string;
  kind: FeedKind;
  agentId?: string;
  text: string;
  ref?: string;
}

export interface Notification {
  id: string;
  time: string;
  title: string;
  body: string;
  severity: Severity;
  target: { view: ViewId; id?: string };
  read: boolean;
}

export type ViewId = 'overview' | 'orchestration' | 'security' | 'oversight' | 'audit' | 'policies' | 'research' | 'settings';

export interface PolicyRule {
  rule: string;
  enforcement: 'enforced' | 'partial' | 'procedural' | 'gap';
  point: string;
  evidence: string;
}

export interface Policy {
  id: string;
  name: string;
  category: string;
  version: string;
  status: 'active' | 'draft';
  owner: string;
  approvedBy: string;
  effective: string;
  summary: string;
  appliesTo: string[];
  rules: PolicyRule[];
  history: { version: string; date: string; author: string; change: string }[];
}

export interface ProvenanceStep {
  time: string;
  actor: string;
  kind: 'trigger' | 'agent' | 'handoff' | 'tool' | 'policy' | 'permission' | 'approval' | 'alert' | 'intervention' | 'outcome';
  text: string;
  detail?: string;
}

export interface ActionRecord {
  id: string;
  time: string;
  agentId: string;
  action: string;
  caseRef: string;
  deployedBy: string;
  permissionsAuthorisedBy: string;
  policy: string;
  toolsAndData: string[];
  approvalRequired: string;
  operatorIntervened: string;
  evidence: string[];
  outcome: 'completed' | 'denied' | 'held' | 'pending';
  provenance: ProvenanceStep[];
}

export interface Incident {
  id: string;
  title: string;
  alertId: string;
  opened: string;
  agents: string[];
  summary: string;
  events: ProvenanceStep[];
}
