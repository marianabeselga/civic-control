# Future development

*CIVIC CONTROL documentation · Status: proposed directions. None of these is implemented.*

## Directions

| Direction | What it would involve | Related research question |
|---|---|---|
| **Formal validation of the accountability framework** | Structured review of the five dimensions with public-sector operators, auditors, legal scholars and data protection specialists; testing whether real incidents can be reconstructed from the proposed records. | Main question; supporting question 1 |
| **Role-based access for operators, administrators and independent auditors** | Replacing the demonstration role switch with access control from an identity provider, separation of duties, and read-only auditor workspaces. | Supporting question 1 |
| **Integration with agent observability and security infrastructure** | Ingesting structured events from agent runtimes, tool gateways and security tools through open telemetry standards where available. | Supporting question 2 |
| **Evidence integrity and audit-log verification** | Tamper-evident, append-only logs; cryptographic hashing of records; independent verification of log completeness. | Supporting question 3 |
| **User testing and cognitive-load evaluation** | Task-based studies with operators supervising realistic workloads; measures of time to recognise incidents, decision accuracy and workload. | Supporting question 2 |
| **Mapping governance requirements to operational controls** | A structured mapping from institutional policies and applicable legal requirements to specific controls, enforcement points and evidence. | Supporting question 2 |
| **Evaluation of human oversight effectiveness** | Studying whether the approval queue's design, including the separation of recommendation and decision, changes how carefully people review evidence. | Supporting question 2 |

## Suggested sequence

1. **Validate the framework on paper.** Walk through historical or simulated incidents with practitioners and check whether the five dimensions capture what they need.
2. **Test the interface with users.** Run task-based sessions with operators and auditors using the prototype and synthetic scenarios.
3. **Build one real integration.** Connect to a single open-source agent framework in a sandbox, with synthetic data, to test event capture and enforcement points.
4. **Add evidence integrity.** Implement verifiable logs before any use beyond a sandbox.

## Questions that remain open

- What is the minimum record set that makes an agentic incident reconstructable?
- Which controls can be enforced technically, and which will always depend on procedure?
- How should accountability information be shared with citizens affected by agent-assisted decisions?
- How should responsibility mapping handle contractors, integrators and shared services?
