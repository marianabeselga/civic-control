# Research problem

*CIVIC CONTROL documentation · Status: problem framing. Statements are framed as open problems. Sources are listed at the end.*

## Context

Public institutions are exploring AI agents to support case handling, document processing, correspondence and internal coordination. In this project, an **agentic AI system** means a system built on one or more AI models that can plan and carry out multi-step tasks, call tools and data services, and hand work to other agents, with limited step-by-step human direction.

Agentic systems differ from earlier decision-support tools in a way that matters for governance. A decision-support tool typically produces one output that a person reviews. An agentic system produces a *sequence* of actions, some of which have effects before any person reviews them, and some of which are carried out by other agents to which work was delegated.

> **Research-informed problem.** Oversight and audit arrangements built for single-output decision support may not transfer to systems that act in sequences, delegate to each other and use institutional tools directly. Where they do not transfer, institutions may struggle to maintain meaningful human control and to account for what their systems did.

## Governance challenges

### Multi-step autonomous task execution

An agent may plan and execute several steps to reach a goal. Each step can be individually permitted while the sequence as a whole produces an outcome no one intended or approved. Oversight that checks only the final output can miss intermediate effects, such as data accessed or records changed along the way.

### Agent-to-agent delegation

In multi-agent workflows, one agent can hand work to another, or create sub-agents. Delegation can move a task outside the controls designed for the original agent, and it can obscure which agent was responsible for a given step. Unexpected delegation routes, for example bypassing a human review stage, are a distinct risk.

### Access to institutional tools and data

Agents act through tools: case management systems, registries, document stores, outbound communication. Each tool grant extends what an agent can affect. Permissions are often granted for convenience, inherited from templates or left unreviewed, and the purpose for which data may be used is not always technically enforced.

### Distributed decision-making

Outcomes in agentic workflows can emerge from the combined contributions of several agents, configuration choices and human decisions. It is not always clear which contribution was decisive, or where a recommendation ended and a decision began.

### Limits of human oversight

Human oversight is a common safeguard, but its effectiveness depends on whether people have the information, time, authority and independence to exercise judgement. Approval can become routine, and an AI-generated recommendation can be accepted without independent review. Operators supervising many concurrent agents face high cognitive load.

### Responsibility attribution across multiple actors

An agent deployed by a public institution involves several actors: the provider of the AI system, the deploying institution, the institutional owner of the system, the operational team, the authorised human operators and the agents themselves. When something goes wrong, the contribution and authority of each actor may be hard to establish.

### Difficulty reconstructing agentic workflows

Even where logs exist, they are often spread across different systems, use inconsistent identifiers, and record what happened without recording under whose authority it happened. Reconstructing an incident may require manual correlation that is slow, incomplete and dependent on specialist knowledge.

## The unresolved challenge of accountability

These challenges converge on one problem. In a public-sector agentic workflow, an action that affects a citizen can result from the interaction of a provider's model, an institution's configuration, a team's policies, an operator's decisions and an agent's own intermediate choices. Existing practice may not reliably connect these elements into an account that an institution, an auditor or a court-appointed reviewer can inspect.

The prospect of public administrations built around AI agents is set out in *The Agentic State* (REF-01). The *International AI Safety Report 2026* (REF-02) synthesises scientific evidence on the capabilities and risks of general-purpose AI systems, including increasingly autonomous agents, and on the current state of risk management. Regulatory and standards instruments, including the EU AI Act (REF-03), the NIST AI Risk Management Framework (REF-04), the OECD Recommendation on AI (REF-05) and ISO/IEC 42001 (REF-06), address human oversight, accountability and risk management. This project does not interpret those texts. It asks a narrower, practical question about infrastructure.

> **Important.** Operational accountability, meaning the ability to show who acted, under whose authority and with what oversight, is not the same as legal liability. This project addresses the former. Determinations of legal liability remain with competent human, institutional and legal processes.

## Research question

**How can digital oversight infrastructure support accountability, traceability and responsibility allocation in autonomous AI systems deployed by public institutions?**

## Supporting questions

1. **Authority.** How can institutions identify who had authority and responsibility at different stages of an agentic workflow?
2. **Visibility of gaps.** How can oversight interfaces make control gaps, permission boundaries and supervision failures visible?
3. **Limits of traceability.** How can operational traceability support institutional accountability without creating the false impression that complex questions of legal liability have been resolved?

## How the prototype engages with the questions

| Question | Prototype response | Where to look |
|---|---|---|
| Authority | Every significant action is linked to the deploying team, the person who authorised the agent's permissions, the governing policy version and the authorised decision-maker. | Accountability & Audit: action records, responsibility map, decision provenance |
| Visibility of gaps | Policies separate configured rules, operational enforcement and evidence of application. Control gaps and procedural-only controls are shown explicitly. | Governance Policies: control coverage, enforcement column |
| Limits of traceability | The interface organises evidence but makes no liability determination, and states this wherever accountability records are shown. | Accountability & Audit notice; Scope and limitations |

> **Prototype demonstration.** These responses are shown with synthetic data. They illustrate a design approach; they are not evidence that the approach works in practice.

## What this project does and does not claim

- It **does** propose a product framework and demonstrate it in an interactive prototype.
- It **does not** claim empirical findings about how institutions use agents, how effective human oversight is, or how often the risks described occur.
- It **does not** claim compliance with any law, standard or framework. Where instruments are named below, they are candidate reference points for future work.

## References

| ID | Source | Relevance to this project |
|---|---|---|
| REF-01 | Ilves, L. and Kilian, M. (lead authors) (2025). *The Agentic State: Rethinking Government for the Era of Agentic AI*. Vision paper presented at the Tallinn Digital Summit, 9 October 2025. Global Government Technology Centre Berlin. | Vision of agentic AI across the functions of government and public administration |
| REF-02 | Bengio, Y., Clare, S., Prunkl, C. et al. (2026). *International AI Safety Report 2026*. Report number DSIT 2026/001. arXiv:2602.21012. | Scientific evidence on general-purpose AI capabilities, AI agents, emerging risks and risk management |
| REF-03 | Regulation (EU) 2024/1689 of the European Parliament and of the Council laying down harmonised rules on artificial intelligence (Artificial Intelligence Act), in particular Article 14 (human oversight) and Article 26 (obligations of deployers of high-risk AI systems). | Regulatory framing of human oversight and deployer responsibilities |
| REF-04 | National Institute of Standards and Technology (2023). *Artificial Intelligence Risk Management Framework (AI RMF 1.0)*. NIST AI 100-1. | Governance functions and risk management vocabulary |
| REF-05 | OECD. *Recommendation of the Council on Artificial Intelligence*, OECD/LEGAL/0449 (adopted 2019, revised 2024). | Accountability and transparency principles |
| REF-06 | ISO/IEC 42001:2023. *Information technology — Artificial intelligence — Management system*. | Management-system controls and documentation |
