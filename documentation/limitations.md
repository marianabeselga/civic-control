# Scope and limitations

*CIVIC CONTROL documentation · Status: applies to all versions of the prototype.*

## What this prototype is

CIVIC CONTROL demonstrates a product approach to the oversight and accountability of AI agents in public-sector environments. It is intended for discussion with government innovation teams, AI safety and governance researchers, and product strategy teams.

## What this prototype is not

- **It uses synthetic demonstration data.** All agents, cases, people, institutions, alerts, approvals, policies and logs are invented. The institution (Municipality of Valemont) and the AI provider (Aster Model Systems) are fictional.
- **No real citizen information is processed.** The prototype contains no personal data about real people.
- **No real public-sector systems are connected.** There are no network calls to external services, APIs or records.
- **Security events are simulated.** Every alert is a scripted demonstration record.
- **The prototype does not independently detect threats.** It shows how an operator might work with signals from real monitoring infrastructure; it does not produce those signals.
- **It does not determine legal liability.** It organises evidence, authority relationships, control responsibilities and intervention records. It never states that any individual, institution or AI provider is legally liable.
- **It does not claim compliance** with any law, regulation or standard.

> **Important.** Operational accountability is not equivalent to legal liability. Any assessment of legal responsibility requires competent human, institutional and legal processes.

## Simplifications in the demonstration

| Area | In the prototype | In a real deployment |
|---|---|---|
| Roles and access | A demonstration switch changes the operator's role | Roles come from identity and access management, with strong authentication |
| State | Held in browser memory and reset on reload | Durable, access-controlled storage with retention rules |
| Live activity | Synthetic events generated on a timer | Events streamed from agent runtimes and tool gateways |
| Enforcement | Described per rule; nothing is enforced | Enforcement by gateways, tool proxies and policy engines |
| Evidence | Identifiers and hashes are illustrative | Tamper-evident logs with verifiable integrity |
| Suspension | Changes displayed state only | Revokes credentials and stops task scheduling |

## What a real deployment would require

A real deployment would require, at minimum, integration with:

- **agent frameworks and runtimes**, to receive actions, handoffs and delegations as structured events;
- **identity and access management**, for operator roles, agent identities and permission grants;
- **tool and API logging**, through a gateway or proxy that records every tool call and its result;
- **security infrastructure**, such as content scanning, anomaly detection and incident management;
- **institutional governance processes**, including decision-making procedures, data protection review, records management and independent audit.

It would also require legal and data protection assessment in the relevant jurisdiction, accessibility testing, security testing of the platform itself, and evaluation with the people who would use it.

## Interpretive limits

- The prototype shows a design approach. It is not evidence that the approach improves oversight in practice.
- The scenarios were written to illustrate the framework. Real incidents will be less tidy, and records will be incomplete.
- Showing a control as "enforced" in the demonstration does not mean such enforcement is easy to build or reliable in real systems.
