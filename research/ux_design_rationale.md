# UX and product design rationale

*CIVIC CONTROL documentation · Status: proposed design decisions. These choices have not yet been tested with users.*

## Main design principle: operational clarity over information density

Oversight software is often built to show everything. In a live supervision setting, that can work against the operator: the signal that matters competes with hundreds that do not. CIVIC CONTROL is designed around a different test: **can an operator understand the state of the system, and what needs their attention, within a few seconds?**

> **Proposed design decision.** Every screen leads with a judgement (for example, "Attention required: 2 critical alerts and 6 actions waiting for a decision"), followed by the evidence for that judgement, followed by detail on demand.

## Three user groups

| User group | What they need | Primary screens | Characteristic decision |
|---|---|---|---|
| **Public-sector operators** who supervise live agent activity | Fast recognition of problems; clear next actions; confidence that their interventions are recorded | Overview, Agent Orchestration, Safety & Security, Human Oversight | Acknowledge or escalate an alert; approve or reject an action; suspend an agent |
| **Institutional governance teams** who configure permissions and policies | A view of which controls apply to which agent, and whether those controls work | Governance Policies, Agent Orchestration (permissions), Accountability & Audit | Change a permission or policy; close a control gap |
| **Independent auditors and oversight professionals** who inspect evidence and incidents | Complete, ordered evidence; clear authority chains; no editorial conclusions | Accountability & Audit, Governance Policies | Determine whether controls and oversight operated as intended |

The interface lets the same records serve all three groups. A demonstration role switch shows how permissions change what each role can do: for example, an auditor has read-only access, and only the authorised decision-maker can approve or reject a request.

## Why the platform uses these patterns

### A central operations dashboard

Operators need a single place to start. The Overview combines a situation summary, a strip showing each agent's state in workflow order, six metrics, an attention list ordered by severity and by effect on citizens, recent incidents and a live activity feed. Each element links to the screen where the operator can act.

### Visual agent orchestration

Multi-agent workflows are hard to understand from lists. A workflow map shows the order of agents, the human decision point, active and paused handoffs and blocked delegation attempts. Selecting an agent opens an inspector with its task, permissions, tools, recent actions and dependencies, so structure and detail are visible together.

### Dedicated safety and security monitoring

Security events in agentic systems need context to be actionable: which agent, which permissions, which workflow, which policy. A dedicated screen gives each alert that context, a plain statement of potential impact and a short list of recommended actions, and records acknowledgement, escalation and resolution.

### A human approval queue

Human authorisation is the main safeguard for actions that affect citizens. The queue is designed to support real review rather than routine approval:

- The **AI-generated recommendation** is shown in a dashed, violet panel labelled "not a decision". The **authorised human decision** is shown in a separate, solid panel that stays empty until a person decides.
- The authorised decision-maker is named for each request. Other roles can escalate or request information but cannot approve or reject.
- Evidence is listed with its status (verified, missing, flagged), and caveats about the recommendation are shown next to it.
- For rights-affecting actions, approval requires a written rationale and confirmation that the evidence was reviewed.
- The consequences of approving and of rejecting are stated before the decision.

### Incident reconstruction and audit trails

Auditors need sequence and authority, not summaries. Action records answer eight fixed accountability questions. Decision provenance shows the chain of authority and the sequence of events. Incident reconstruction lets a reviewer step through events, filter by type and see operator interventions appear as they are recorded.

### A governance policy centre

Policies are shown with three separate columns: the configured rule, how it is enforced in operation, and the evidence that it was applied. This makes visible the difference between having a policy and having a working control.

## Reducing cognitive load

- **Information hierarchy.** Judgement first, then evidence, then detail. Secondary information sits behind tabs and expandable rows.
- **Contextual alerts.** Alerts appear where they are relevant: on agent nodes, in the inspector, next to approval requests they affect.
- **Clear status indicators.** Five agent states and three severity levels, each with a consistent colour, icon and text label. Colour is never the only signal.
- **Accessible intervention controls.** Primary actions are large, labelled and placed consistently. Destructive or significant actions ask for a reason and confirm what will happen.
- **Consistent identifiers.** Alerts, approvals, actions, policies and agents keep stable IDs that link across screens.

## Accessibility

The prototype uses semantic landmarks, keyboard-operable controls, visible focus states, labelled switches and dialogs, live regions for notifications, and a reduced-motion setting that also respects the system preference. Text and status colours are chosen for contrast against the dark surfaces. A full accessibility audit has not been carried out.

## Visual direction

The visual language aims for a premium, trustworthy institutional product rather than a marketing page or a "control room" aesthetic.

- **Palette.** Deep, near-black purple backgrounds with violet and lavender accents. Purple is used as an institutional, calm accent that is distinct from the status colours.
- **Restrained glass.** Surfaces are near-opaque with a faint top highlight. Translucency and blur are reserved for floating layers such as menus and dialogs.
- **Typography.** Inter, with SF Pro as a fallback, chosen for legibility at small sizes and tabular figures for numbers.
- **Status colours.** A restrained green, an amber and a muted red are reserved for status and never used as decoration.
- **What was avoided.** Neon, cyberpunk motifs, dense multi-chart dashboards and decorative gradients behind content.

<!-- figure:palette -->

## Open questions for user testing

- Does leading with a judgement help operators, or does it reduce their attention to the underlying evidence?
- Does the visual separation of recommendation and decision change how carefully approvers review evidence?
- Which accountability questions do auditors actually ask first, and in which order?
- How many concurrent agents can one operator supervise with this interface before performance degrades?
