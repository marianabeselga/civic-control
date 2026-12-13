# CIVIC CONTROL

**Agent Oversight & Accountability Platform**

*Making autonomous AI systems observable, governable and accountable.*

[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-A78BFA)](https://marianabeselga.github.io/civic-control/)
[![License: All rights reserved](https://img.shields.io/badge/license-all%20rights%20reserved-C4B5FD)](LICENSE)
![React](https://img.shields.io/badge/React-19-30205B)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-30205B)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-30205B)

**Author:** Mariana Beselga

CIVIC CONTROL explores how digital oversight infrastructure could help public institutions maintain meaningful human control over autonomous AI agents, and account for what those agents do. It combines an interactive operational interface with a proposed accountability framework and design documentation.

**[▶ Open the live demo](https://marianabeselga.github.io/civic-control/)** · [Research & Design documentation](research/research_problem.md)

> **Note:** All data is synthetic. No real public-sector systems or citizen records are connected. Security events are simulated. The platform does not determine legal liability.

![CIVIC CONTROL operations command center](docs/screenshots/hero.png)

<sub>Operations command center with synthetic demonstration data. Replace with an updated capture if the interface changes.</sub>

### Screens

| Agent Orchestration | Human Oversight |
|---|---|
| ![Agent Orchestration: workflow map and agent inspector](docs/screenshots/orchestration.png) | ![Human Oversight: approval queue separating recommendation and decision](docs/screenshots/human-oversight.png) |
| **Accountability & Audit** | **Governance Policies** |
| ![Accountability & Audit: action records answering eight accountability questions](docs/screenshots/accountability-audit.png) | ![Governance Policies: configured rule, enforcement and evidence](docs/screenshots/governance-policies.png) |

| Research & Design |
|---|
| ![Research & Design: documentation rendered in the application](docs/screenshots/research-design.png) |

---

## Contents

- [Research problem](#research-problem)
- [Product vision](#product-vision)
- [Core capabilities](#core-capabilities)
- [Accountability model](#accountability-model)
- [UX design principles](#ux-design-principles)
- [Technology stack](#technology-stack)
- [Running the prototype](#running-the-prototype)
- [Publishing on GitHub Pages](#publishing-on-github-pages)
- [Prototype limitations](#prototype-limitations)
- [Future development](#future-development)
- [Repository structure](#repository-structure)
- [Terminology](#terminology)
- [Author](#author)
- [How to cite](#how-to-cite)
- [Licence](#licence)

## Research problem

Public institutions are exploring **agentic AI systems**: systems that can plan and carry out multi-step tasks, call institutional tools and data services, and hand work to other agents with limited step-by-step human direction. These systems raise governance challenges that oversight arrangements designed for single-output decision support may not address: multi-step execution, agent-to-agent delegation, direct access to tools and data, distributed decision-making, the limits of human oversight, responsibility spread across several actors, and the difficulty of reconstructing what happened.

**Research question.** How can digital oversight infrastructure support accountability, traceability and responsibility allocation in autonomous AI systems deployed by public institutions?

**Supporting questions.**

1. How can institutions identify who had authority and responsibility at different stages of an agentic workflow?
2. How can oversight interfaces make control gaps, permission boundaries and supervision failures visible?
3. How can operational traceability support institutional accountability without creating the false impression that complex questions of legal liability have been resolved?

Full framing and references: [research/research_problem.md](research/research_problem.md).

## Product vision

CIVIC CONTROL translates AI governance principles into product capabilities. Its central principle is:

> **Autonomous AI must remain observable, governable and accountable.**

Four functions work together and write to one shared accountability record: **agent orchestration**, **safety and security monitoring**, **human oversight** and **accountability and audit**, supported by a **governance policy** layer. Accountability information is collected during routine supervision rather than reconstructed only after an incident.

Overview: [documentation/product_overview.md](documentation/product_overview.md).

## Core capabilities

| Module | What it does in the prototype |
|---|---|
| **Operations command center** | Situation summary, workflow state by agent, six operational metrics, a prioritised attention list, recent incidents and a filterable live activity feed. |
| **Agent Orchestration** | Interactive map of a six-agent public-service case management workflow, with a human decision point and a blocked delegation. Inspect each agent's task, permissions, tools, recent actions and dependencies; suspend or reinstate agents. |
| **Safety & Security** | Simulated alerts for unexpected tool access, permission boundary violations, suspicious data access, possible prompt injection, unusual behaviour, circular task execution, unexpected delegation and potential data leakage. Acknowledge, escalate, record resolution, suspend. |
| **Human Oversight** | Approval queue that separates the **AI-generated recommendation** from the **authorised human decision**. Role-checked approve, reject, escalate, request information and suspend controls, with rationale and evidence review. |
| **Accountability & Audit** | Action records answering eight accountability questions, a responsibility map, decision provenance, an interactive incident reconstruction and a human intervention log. |
| **Governance Policies** | Policy register separating the configured rule, its operational enforcement and evidence that it was applied. Version history and an agent-by-control matrix. |
| **Research & Design** | This repository's Markdown documentation, rendered in the application with live diagrams and Markdown export. |

## Accountability model

The proposed model organises accountability information into five dimensions:

| Dimension | Question it answers |
|---|---|
| **A · Actor identification** | Which provider, institution, team, operator and agent were involved? |
| **B · Authority and permissions** | Under what responsibilities, permissions, autonomy limits and policies did the agent act? |
| **C · Action traceability** | What did the agent do, delegate, access and attempt, and which checks applied? |
| **D · Human oversight and intervention** | Where was human oversight required, and did it occur? |
| **E · Incident reconstruction** | Can the sequence be reconstructed by connecting A to D? |

```mermaid
flowchart LR
  A[A · Actors] --> E[E · Incident reconstruction]
  B[B · Authority and permissions] --> E
  C[C · Action traceability] --> E
  D[D · Human oversight] --> E
  E --> R[Human investigation and institutional review]
```

**Operational accountability is not equivalent to legal liability.** The framework supports evidence collection and institutional assessment. It does not resolve legal responsibility automatically. It is presented as a proposed product framework, not as an established legal or academic standard.

Details and a worked example: [research/accountability_model.md](research/accountability_model.md).

## UX design principles

- **Operational clarity over information density.** Each screen leads with a judgement, then the evidence, then detail on demand.
- **Recommendation is not decision.** AI output and authorised human decisions are recorded and displayed as different kinds of record.
- **Authority is always visible.** Every action links to who deployed the agent, who granted its permissions and which policy applied.
- **Show control gaps.** Configured policy, operational enforcement and evidence of application are kept apart.
- **Low cognitive load.** Consistent status language, contextual alerts, stable identifiers and accessible intervention controls.
- **Premium, restrained visual language.** Deep purple surfaces, violet accents, restrained glass, Inter typography and status colours reserved for status.

Rationale and user groups: [research/ux_design_rationale.md](research/ux_design_rationale.md).

## Technology stack

| Layer | Choice |
|---|---|
| UI | React 19, TypeScript (strict) |
| Styling | Tailwind CSS v4 with design tokens in `src/index.css` |
| Build | Vite |
| State | React context and reducer; no backend |
| Data | Local synthetic data in `src/data/` |
| Documentation | Markdown in `research/` and `documentation/`, imported raw and rendered in-app |
| Icons and diagrams | Hand-drawn SVG icon set; HTML/SVG diagrams; Mermaid in Markdown for GitHub |

No external APIs are called. The only network request is for the Inter web font.

## Running the prototype

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev        # start the development server
npm run build      # type-check and build for production
npm run preview    # serve the production build
```

Suggested walkthrough:

1. **Overview**: read the situation summary and open the first item under *Attention required*.
2. **Safety & Security**: inspect SEC-1041 (possible prompt injection), acknowledge it, then escalate or record a resolution.
3. **Human Oversight**: open APR-2207. As Operations supervisor you cannot approve it; switch to Eligibility officer from the prompt, review the evidence and record a decision.
4. **Agent Orchestration**: suspend the Document Verification Agent and watch downstream handoffs pause.
5. **Accountability & Audit**: open incident INC-0412 and step through the timeline; your interventions appear in it.
6. **Governance Policies**: compare configured rules with their enforcement and evidence.

## Publishing on GitHub Pages

The repository includes a workflow (`.github/workflows/deploy.yml`) that builds the app and publishes it to GitHub Pages on every push to `main`.

1. Create a public repository named `civic-control` and push this project to its `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab). The site appears at `https://YOUR-USERNAME.github.io/civic-control/`.
4. Replace `YOUR-USERNAME` in the live demo link at the top of this README.

The app uses hash-based navigation (for example `#oversight`), so every screen works on GitHub Pages without server configuration.

## Prototype limitations

- Synthetic demonstration data only; the institution and AI provider are fictional.
- No real citizen information is processed; no public-sector systems are connected.
- Security events are simulated; the prototype does not detect threats.
- It does not determine legal liability and does not claim compliance with any law or standard.
- State is held in memory and resets on reload.
- A real deployment would require integration with agent frameworks, identity and access management, tool and API logging, security infrastructure and institutional governance processes.

Full statement: [documentation/limitations.md](documentation/limitations.md).

## Future development

Formal validation of the accountability framework; role-based access for operators, administrators and independent auditors; integration with agent observability and security infrastructure; evidence integrity and audit-log verification; user testing and cognitive-load evaluation; mapping governance requirements to operational controls; and evaluation of human oversight effectiveness.

Details: [documentation/future_development.md](documentation/future_development.md).

## Repository structure

```
civic-control/
├── README.md
├── LICENSE
├── CITATION.cff                  # citation metadata
├── .github/workflows/
│   └── deploy.yml                # GitHub Pages deployment
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── docs/
│   └── screenshots/              # README images
├── documentation/
│   ├── product_overview.md       # 10.1 overview, 10.5 modules, 10.7 contribution
│   ├── limitations.md            # 10.6 scope and limitations
│   └── future_development.md     # 10.8 future development
├── research/
│   ├── research_problem.md       # 10.2 research problem and references
│   ├── accountability_model.md   # 10.4 proposed accountability model
│   └── ux_design_rationale.md    # 10.3 UX and product design rationale
└── src/
    ├── main.tsx, App.tsx, index.css
    ├── components/
    │   ├── layout/               # Sidebar, Topbar (workspace, search, notifications, profile)
    │   ├── ui/                   # Design-system primitives, icons, suspend flow
    │   └── diagrams/             # Responsibility map, documentation figures
    ├── data/                     # Synthetic agents, alerts, approvals, policies, audit records
    ├── lib/                      # Utilities and a small Markdown renderer
    ├── state/                    # Store (reducer) and navigation
    ├── types/                    # Domain model
    └── views/                    # One file per screen
```

## Terminology

The same terms are used in the application and in all documentation.

| Term | Meaning in this project |
|---|---|
| Agent | An AI component that carries out scoped tasks within the workflow |
| Sub-agent | An agent to which another agent delegates part of a task |
| Deploying institution | The public body that decides to use the agents and remains responsible for the service |
| Institutional owner | The person accountable for the agent system's configuration and permissions |
| Authorised human operator | A person with a delegated mandate to supervise agents and take specified decisions |
| Authorised decision-maker | The role entitled to approve or reject a specific request |
| AI-generated recommendation | An agent's proposed outcome; never a decision |
| Intervention | A recorded human action: approval, rejection, escalation, override, suspension, reinstatement, information request, acknowledgement or resolution |
| Operational accountability | The ability to show who acted, under whose authority and with what oversight |
| Legal liability | A determination made by competent legal processes; outside the scope of the platform |

## Author

**Mariana Beselga** — concept, research, accountability framework, product and interface design.

Researcher in frontier AI governance and global affairs.

## How to cite

If you refer to this project, please cite it as:

> Beselga, M. (2026). *CIVIC CONTROL: Agent Oversight & Accountability Platform* (Version 0.1.0) [Software and documentation]. GitHub. https://github.com/YOUR-USERNAME/civic-control

Citation metadata is also available in [CITATION.cff](CITATION.cff), which GitHub uses for the **Cite this repository** button.

## Licence

© 2026 Mariana Beselga. **All rights reserved.**

The code, documentation, accountability framework, interface design, screenshots and the name CIVIC CONTROL are the author's intellectual property. They are published for viewing, evaluation and academic study only.

- You may view the repository and the live demo, and quote short excerpts of the documentation with attribution and citation.
- You may not copy, modify, redistribute, sell, deploy or use any part of this work for commercial, governmental or institutional purposes without the author's prior written permission.
- Licensing, pilots and collaborations: contact the author through her GitHub profile.

See [LICENSE](LICENSE) for the full terms. Third-party dependencies remain under their own licences. All names, institutions, cases and records in the demonstration are fictional.
