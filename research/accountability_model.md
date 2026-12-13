# Proposed accountability model

*CIVIC CONTROL documentation · Status: proposed product framework. This is not an established legal or academic standard and has not been formally validated.*

## Purpose

The CIVIC CONTROL accountability model describes what information an oversight platform should hold so that an institution can account for the actions of its AI agents. It organises that information into five dimensions. Together they let operators and auditors answer, for any significant action: **who acted, under whose authority, under which policy, with what human involvement, and on what evidence**.

> **Important.** Operational accountability is not equivalent to legal liability. The framework supports evidence collection and institutional assessment. It does not resolve legal responsibility, and the platform never declares that an individual, institution or AI provider is legally liable.

## The five dimensions

```mermaid
flowchart TB
  A[A · Actor identification] --> E
  B[B · Authority and permissions] --> E
  C[C · Action traceability] --> E
  D[D · Human oversight and intervention] --> E
  E[E · Incident reconstruction] --> R[Human investigation, institutional review<br/>and legally informed assessment]
  R -.-x L[Automatic determination of legal liability]
```

<!-- figure:accountability-model -->

### A. Actor identification

Identifies every actor involved in deploying and operating an agent.

| Actor | Example in the prototype | Why it matters |
|---|---|---|
| AI system developer or provider | Aster Model Systems (fictional) | Supplies the model and runtime; its documentation and incident notices are part of the evidence. |
| Deploying institution | Municipality of Valemont, Department of Social Services (fictional) | Decides to deploy, sets purpose, and remains responsible for the public service. |
| Responsible institutional team | Case Operations; Benefits Policy Unit | Operates the workflow and configures policies within its mandate. |
| Authorised human operator | Operations supervisor; Eligibility officer | Takes decisions within a delegated mandate. |
| Agent or sub-agent | Six agents and one OCR sub-agent | Executes tasks; has no authority of its own beyond what it is granted. |

### B. Authority and permissions

Records the authority under which each action is performed:

- **Assigned responsibilities**: the agent's purpose and task scope.
- **Approved permissions**: each grant, who approved it and under which policy version.
- **Tool and data access**: the tools an agent may call and the data it may read or write, including constraints such as purpose limitation.
- **Autonomy boundaries**: what the agent may do without a human, for example "recommendation only".
- **Applicable institutional policies**: the policy and version in force when the action occurred.

### C. Action traceability

Maintains structured records of significant events:

- agent actions, including denied attempts;
- task delegation and handoffs between agents;
- data and tool access;
- policy and permission checks and their results;
- human approvals;
- system warnings and interventions.

Each record carries shared identifiers (actor, permission, policy, action and case) so that records from different sources can be joined.

### D. Human oversight and intervention

Documents where human oversight is required and whether it occurred:

- approval requests and the authorised decision-maker for each;
- human decisions, with the decision-maker's role, the time and a written rationale;
- escalations;
- suspensions and reinstatements;
- overrides of agent behaviour;
- intervention timestamps.

> **Proposed design decision.** An AI-generated recommendation and an authorised human decision are stored and displayed as different kinds of record. A recommendation never becomes a decision by default or by timeout.

### E. Incident reconstruction

Connects the other four dimensions so that operators and auditors can reconstruct an incident as one sequence: the initial event, agent actions, tool access, permission checks, human approvals, alerts, interventions and the final outcome.

Reconstruction is the point at which the framework is tested. If an incident cannot be reconstructed from the records, at least one of dimensions A to D is incomplete.

## From dimensions to product features

| Dimension | Where it appears in CIVIC CONTROL |
|---|---|
| A · Actor identification | Responsibility map; deploying team on every action record |
| B · Authority and permissions | Agent inspector (permissions, grantors, policies); Governance Policies |
| C · Action traceability | Live activity feed; action records; decision provenance |
| D · Human oversight and intervention | Approval queue; suspend and reinstate controls; human intervention log |
| E · Incident reconstruction | Interactive incident timeline linked to alerts, approvals and interventions |

## Worked example (synthetic)

> **Prototype demonstration.** Incident INC-0412 in the prototype shows the model applied to a simulated prompt-injection attempt.

1. An applicant uploads three documents. The Intake Agent opens a case and hands it to the Classification Agent, which hands it to the Document Verification Agent (**C**).
2. Text extracted by the OCR sub-agent contains an instruction to mark all documents as verified. The agent requests a bulk status update (**C**).
3. The verification service denies the request because the agent's permission allows one document at a time, under POL-TAP-03 v1.4, granted by the institutional owner (**B**, **A**).
4. A simulated content rule raises critical alert SEC-1041, and the agent quarantines the file (**C**).
5. The agent asks for the file to be released. The request goes to the Operations supervisor, who is the authorised decision-maker for this action, with a warning that the recommendation comes from the agent under review (**D**).
6. Any acknowledgement, escalation, suspension or resolution by an operator is appended to the incident timeline as it happens (**D**, **E**).

The resulting record shows what happened and under whose authority. It does not say whether anyone is legally liable, and it is not designed to.

## Limits of the model

- The model depends on the completeness and integrity of the underlying records. Evidence integrity is not implemented in the prototype.
- Some controls rely on an agent's own reports. The model marks these, but cannot make them independent.
- The categories of actor are a starting point. Real deployments may involve integrators, contractors, data controllers and oversight bodies that need their own entries.
- The model has not been tested with operators, auditors or legal reviewers. See [Future development](../documentation/future_development.md).
