import type { Role, RoleId } from '../types';

// Synthetic, fictional organisation used throughout the demonstration.
export const DEMO_DATE = '13 Dec 2026';

export const workspaces = [
  { id: 'social', name: 'Social Services', org: 'Municipality of Valemont', configured: true },
  { id: 'licensing', name: 'Licensing & Permits', org: 'Municipality of Valemont', configured: false },
  { id: 'health', name: 'Health Administration', org: 'Municipality of Valemont', configured: false },
];

export const roles: Record<RoleId, Role> = {
  ops: {
    id: 'ops',
    title: 'Operations supervisor',
    person: 'R. Almeida',
    mandate: 'Supervises live agent operations. May approve operational actions, acknowledge and escalate alerts, and suspend agents.',
  },
  eligibility: {
    id: 'eligibility',
    title: 'Eligibility officer',
    person: 'J. Ferreira',
    mandate: 'Authorised public official. Takes decisions that affect applicants’ benefits under the institution’s decision-making procedure.',
  },
  governance: {
    id: 'governance',
    title: 'Governance lead',
    person: 'M. Duarte',
    mandate: 'Configures policies and permissions. Approves data access beyond an agent’s standing scope. Receives escalations.',
  },
  auditor: {
    id: 'auditor',
    title: 'Independent auditor',
    person: 'External Audit Office',
    mandate: 'Read-only access to records, provenance and intervention logs. Cannot take operational decisions.',
  },
};

export const provider = {
  name: 'Aster Model Systems',
  note: 'Fictional AI system provider',
};

export const institution = {
  name: 'Municipality of Valemont',
  unit: 'Department of Social Services',
  note: 'Fictional deploying institution',
};
