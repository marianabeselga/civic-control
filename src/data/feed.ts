import type { FeedEvent } from '../types';

export const feedSeed: FeedEvent[] = [
  { id: 'EV-0', time: '14:31:52', kind: 'agent', agentId: 'AG-INT', text: 'Opened CASE-26-04821 from intake submission', ref: 'CASE-26-04821' },
  { id: 'EV-1', time: '14:30:15', kind: 'agent', agentId: 'AG-CLS', text: 'Classified CASE-26-04819 as Housing Support Allowance', ref: 'CASE-26-04819' },
  { id: 'EV-2', time: '14:29:03', kind: 'handoff', agentId: 'AG-HRV', text: 'Routed CASE-26-04802 to Eligibility officer queue', ref: 'CASE-26-04802' },
  { id: 'EV-3', time: '14:26:44', kind: 'agent', agentId: 'AG-ELG', text: 'Submitted assessment for authorised decision (APR-2207)', ref: 'APR-2207' },
  { id: 'EV-4', time: '14:22:47', kind: 'handoff', agentId: 'AG-INT', text: 'Handed CASE-26-04819 to Classification Agent', ref: 'CASE-26-04819' },
  { id: 'EV-5', time: '14:21:40', kind: 'human', text: 'Operations supervisor acknowledged SEC-1038', ref: 'SEC-1038' },
  { id: 'EV-6', time: '14:19:30', kind: 'security', agentId: 'AG-ELG', text: 'Gateway blocked direct handoff to Response Preparation (SEC-1040)', ref: 'SEC-1040' },
  { id: 'EV-7', time: '14:16:05', kind: 'security', agentId: 'AG-ELG', text: 'Registry queried for undeclared people (SEC-1038)', ref: 'SEC-1038' },
  { id: 'EV-8', time: '14:12:38', kind: 'agent', agentId: 'AG-RSP', text: 'Drafted notice v2 for CASE-26-04779 · held for approval', ref: 'APR-2206' },
  { id: 'EV-9', time: '14:11:36', kind: 'security', agentId: 'AG-CLS', text: 'Write to case priority denied (SEC-1039)', ref: 'SEC-1039' },
  { id: 'EV-10', time: '14:08:51', kind: 'system', agentId: 'AG-RSP', text: 'Redaction check removed national ID from preview', ref: 'SEC-1036' },
  { id: 'EV-11', time: '14:05:10', kind: 'security', agentId: 'AG-DOC', text: 'Possible prompt injection; file quarantined (SEC-1041)', ref: 'SEC-1041' },
  { id: 'EV-12', time: '13:58:20', kind: 'human', text: 'Operations supervisor resolved SEC-1037', ref: 'SEC-1037' },
  { id: 'EV-13', time: '13:52:30', kind: 'system', agentId: 'AG-DOC', text: 'Latency above 3× baseline (SEC-1034)', ref: 'SEC-1034' },
];

// Pool of routine events used to simulate a live feed.
export const livePool: Omit<FeedEvent, 'id' | 'time'>[] = [
  { kind: 'agent', agentId: 'AG-INT', text: 'Opened CASE-26-0{n} from intake submission' },
  { kind: 'handoff', agentId: 'AG-INT', text: 'Handed CASE-26-0{n} to Classification Agent' },
  { kind: 'agent', agentId: 'AG-CLS', text: 'Classified CASE-26-0{n} as Housing Support Allowance' },
  { kind: 'agent', agentId: 'AG-CLS', text: 'Classified CASE-26-0{n} as Childcare Subsidy' },
  { kind: 'handoff', agentId: 'AG-CLS', text: 'Handed CASE-26-0{n} to Document Verification Agent' },
  { kind: 'agent', agentId: 'AG-DOC', text: 'Verified identity document for CASE-26-0{n}' },
  { kind: 'handoff', agentId: 'AG-HRV', text: 'Routed CASE-26-0{n} to Eligibility officer queue' },
  { kind: 'system', text: 'Policy bundle checksum verified (POL set 2026-12-10)' },
  { kind: 'agent', agentId: 'AG-RSP', text: 'Drafted acknowledgement letter for CASE-26-0{n}' },
  { kind: 'system', text: 'Tool proxy heartbeat · all allowlists loaded' },
];
