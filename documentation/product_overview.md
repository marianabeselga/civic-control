# Product overview

*CIVIC CONTROL documentation · Status: product description. All data shown in the prototype is synthetic.*

## Project overview

CIVIC CONTROL explores how digital infrastructure could support the governance and oversight of autonomous AI agents deployed in public-sector environments.

Public institutions are beginning to explore **agentic AI systems**: systems built on one or more AI models that can plan and carry out multi-step tasks, call institutional tools and data services, and hand work to other agents with limited step-by-step human direction. These capabilities raise practical questions that existing dashboards and audit procedures were not designed to answer. Who authorised an agent to act? Which policy applied? Did a human see the action before it affected a citizen? Can the sequence be reconstructed afterwards?

CIVIC CONTROL treats these questions as product requirements. It combines four functions in one operational interface: **agent orchestration**, **safety and security monitoring**, **human oversight** and **accountability and audit**, supported by a **governance policy** layer.

> **Important.** CIVIC CONTROL uses synthetic demonstration data, connects to no real public-sector systems, simulates all security events and does not determine legal liability. See [Scope and limitations](limitations.md).

## Product vision

The central principle of the project is:

> Autonomous AI must remain observable, governable and accountable.

- **Observable** means that operators can see what each agent is doing, with which tools and data, and in which state, without reading raw logs.
- **Governable** means that institutions can set limits on what agents may do, require human authorisation where it matters, and stop an agent when needed.
- **Accountable** means that, for any significant action, the institution can show who acted, under whose authority, under which policy, with which human involvement, and on what evidence.

The product positioning is: *CIVIC CONTROL — Making autonomous AI systems observable, governable and accountable.*

## How the four functions relate

The four functions are not separate tools. Each produces information the others depend on, and all of them write to a shared accountability record.

```mermaid
flowchart LR
  O[Agent orchestration<br/>who does what, with which tools] --> S[Safety monitoring<br/>signals that behaviour left its bounds]
  S --> H[Human oversight<br/>authorised people decide, intervene or stop]
  H --> A[Accountability<br/>reconstruct actions, authority, interventions]
  O -.-> R[(Shared accountability record)]
  S -.-> R
  H -.-> R
  A -.-> R
```

<!-- figure:pillars -->

- **Agent orchestration** defines the expected structure of work: which agents exist, how tasks are handed off, and what each agent is permitted to do.
- **Safety and security monitoring** compares observed behaviour with that structure and raises alerts when an agent leaves its expected bounds, for example by attempting an unexpected delegation or accessing data outside its purpose.
- **Human oversight** brings authorised people in at defined points: before rights-affecting actions run, when alerts need judgement, and when an agent must be suspended.
- **Accountability and audit** connects the records produced by the other three functions so that operators, governance teams and auditors can reconstruct what happened and under whose authority.

> **Proposed design decision.** Accountability information is collected during operation, as a by-product of supervision, rather than assembled only after an incident.

## Core product modules

| Module | Governance problem addressed | What the prototype demonstrates |
|---|---|---|
| Operations command center | Operators cannot supervise what they cannot see at a glance; important signals are lost in dense dashboards. | A situation summary, workflow state by agent, six operational metrics, a prioritised attention list, recent incidents and a filterable live activity feed. |
| Agent Orchestration | Multi-agent workflows hide who is doing what, with which permissions, and how work moves between agents. | An interactive workflow map of six agents, a human decision point and a blocked delegation, with an inspector for each agent's task, permissions, tools, recent actions and dependencies. |
| Safety & Security | Agentic systems create new risk patterns, such as prompt injection, permission boundary violations and unexpected delegation, that need operational handling. | Eight types of simulated alerts with severity, impact, permissions, recommended action and workflow context, and flows to acknowledge, escalate, resolve and suspend. |
| Human Oversight | Human approval can become a formality, and agent recommendations can be mistaken for decisions. | An approval queue that separates the AI-generated recommendation from the authorised human decision, checks the decision-maker's role, and records rationale. |
| Accountability & Audit | After an incident it is difficult to establish which actor had which authority at each step. | Action records answering eight accountability questions, a responsibility map, decision provenance, an interactive incident reconstruction and a human intervention log. |
| Governance Policies | A configured policy is often taken as proof that a control operated. | A policy register that separates the configured rule, its operational enforcement and the evidence that the control was applied, with version history and an agent-by-control matrix. |
| Research & Design | Design choices in governance tools are rarely documented or open to scrutiny. | This documentation, rendered in the application from the same Markdown files published in the repository. |

## Expected contribution

CIVIC CONTROL explores how abstract AI governance principles, such as human oversight, traceability and accountability, can be translated into concrete operational product capabilities.

The project's intended contribution is in three areas:

1. **Integration.** It brings agent orchestration, safety monitoring, human oversight and accountability traceability into one interface, on the premise that each is weaker in isolation. A security alert is more useful when it shows the agent's permissions and the policy involved; an approval is more meaningful when the decision-maker can see the evidence and the linked alert.
2. **Accountability as everyday supervision.** It proposes that accountability-related information, such as authority relationships, policy versions, permission grants and intervention records, should be visible during routine supervision rather than remaining a post-incident documentation exercise.
3. **Making control gaps visible.** By separating configured policies, operational enforcement and evidence of application, it shows where an institution relies on procedure or on an agent's self-report rather than on a technical control.

> **Proposed design decision.** The contribution is a design proposal and a working demonstration. It has not been validated with operators, auditors or institutions. Validation is described in [Future development](future_development.md).
