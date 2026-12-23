# N08 — Software Development Organization — Module Blueprint v1.0

PO approved 2026-12-19 ICT (TesterLab conversation: approval of the four-lesson proposal, explicit request for detailed content and Git update; earlier Newbie modules to be reviewed separately later). Domain Newbie; aspiring software testers without IT background. This is the approved curriculum blueprint and N08-specific depth/acceptance boundary, not the authored lessons, bank or exercise design. Follow [CP](../../docs/content-production/lesson/README.md), [QP](../../docs/content-production/question/README.md) and [PP](../../docs/content-production/practice/README.md).

## Purpose and outcomes

N07 teaches how software is developed; N08 teaches who participates, how desired behavior is expressed, how work is organized and how people collaborate. Teach the organizational mental model before tester application. By the end, a learner can:
- Explain the purpose, typical contribution and limits of common roles, identify the appropriate people to consult, and distinguish team accountability from individual tasks.
- Read a simple software requirement, business rule, user story and acceptance criteria; distinguish desired behavior from observed behavior and implementation choices; recognize missing information instead of inventing a rule.
- Interpret a small work backlog or board, distinguish work item types and metadata, trace related items and explain a dependency or blocker without mistaking status for evidence.
- Describe how a feature evolves through cross-role clarification, design, implementation, verification and feedback; communicate an observation and a specific question to the appropriate people.

Module identity: newbie-n08; slug software-development-organization; order 8; Vietnamese title **Tổ chức và phối hợp trong dự án phần mềm**. Validate technical identities against actual registry/schema before authoring; escalate genuine conflicts. Four ordered lessons:

| Lesson | Canonical ID / slug | Core focus |
| --- | --- | --- |
| N08.01 — Vai trò trong dự án phần mềm | newbie-n08-project-roles / project-roles | Roles, responsibilities, contributions and decision boundaries |
| N08.02 — Yêu cầu phần mềm và tiêu chí chấp nhận | newbie-n08-requirements-acceptance-criteria / requirements-acceptance-criteria | Requirements, business rules, user stories and acceptance criteria |
| N08.03 — Tổ chức và quản lý công việc | newbie-n08-work-organization / work-organization | Work-item hierarchy, related items, metadata and workflow |
| N08.04 — Phối hợp trong đội phát triển phần mềm | newbie-n08-team-collaboration / team-collaboration | Collaboration, clarification, change, evidence and blockers |

## N08.01 — Vai trò trong dự án phần mềm

### Required knowledge and depth

- Explain why teams divide responsibilities and coordinate across specialties. A role is a responsibility, not necessarily a separate job title or person; one person may hold several roles and structures vary.
- Product Owner (PO): product value, priorities and backlog decisions in the applicable team/framework; Product Manager: product direction, discovery and strategy where that title exists; Project Manager (PM): project coordination, scope/schedule/resources and dependencies where applicable. Compare purpose and typical decisions rather than presenting interchangeable abbreviations or claiming universal authority.
- Business Analyst (BA): clarifies business needs, workflows, rules and requirements; UI/UX Designer: explores user needs and designs interaction/presentation; Developer: implements and maintains software (frontend/backend distinctions from N03); Tester: evaluates behavior and communicates quality evidence, uncertainty and risk. Explain QA as broader quality assurance; titles and common use of QA/Tester differ, and the whole team contributes to quality.
- DevOps Engineer: typical collaboration around build/deployment/operations and reliability; do not teach pipeline setup. Scrum Master: helps facilitate Scrum and team effectiveness, not automatically a project manager or task assigner. Distinguish Scrum-specific accountabilities from general company job titles.
- Stakeholder, customer and end user: distinguish affected/interested parties, buyer/sponsor and actual user (which may overlap). Avoid implying feedback alone authorizes changing scope.

### Application and learning evidence

Use a realistic feature such as checkout delivery options: show who clarifies the delivery policy, designs choices, implements them, verifies behavior and coordinates a blocker. Include a meaningful comparison of commonly confused roles (PO/Product Manager/PM; BA/Developer/Tester; Tester/QA); explain why and when a tester consults each, rather than teaching only abbreviations or job descriptions. A learner should be able to select a relevant contact for an unclear business rule, unexpected behavior, UI inconsistency or unavailable test build, explain the rationale and acknowledge team-specific ownership. Include a different short context for transfer (e.g. appointment booking).

## N08.02 — Yêu cầu phần mềm và tiêu chí chấp nhận

### Required knowledge and depth

- Define a requirement as a needed capability, constraint or outcome; distinguish business need/objective, functional behavior, nonfunctional quality/constraint and business rule. Examples must contrast what the product should achieve, what users/system do, and under what constraints. A business rule may constrain a feature; not every requirement is a user story.
- Show the relation from a business goal to requirement, user story (actor, need, value; common format, not mandatory), acceptance criteria (conditions that indicate acceptable behavior), design/implementation choice and observed actual behavior. Define AC in accessible language with concrete conditions; distinguish AC from a UI mockup, implementation task, test case, Definition of Done and observed result at recognition depth.
- Use a coherent synthetic shopping-cart requirement: a shopper wants to add multiple products so they can buy them together; illustrative AC cover successful addition, quantity and total update according to specified prices, and not exceeding specified stock. Provide the relevant assumptions (e.g. product price and stock, whether adding duplicates increases quantity); where an expectation is not specified, mark it as a clarification question rather than a defect or made-up rule. Show at least one deliberately ambiguous statement and an improved measurable/observable alternative, without teaching formal requirement-review methods.
- Include a contrasting nonfunctional example with an explicit condition/context rather than unsupported performance claims. Explain that acceptance criteria describe agreed observable conditions but are not proof that every possible behavior has been covered; avoid asserting exhaustive test coverage from AC.

### Application and learning evidence

Present a small complete artifact with story, business rule and AC and a simple observed behavior (e.g. displayed cart quantity/total). The learner can identify the intended outcome, relevant condition, expected/observed distinction and an unanswered question (discount stacking, unavailable stock or duplicate products). Explain which person/people to ask and why. Do not turn this into formal test-case writing or a detailed technique lesson. Give a short non-shopping transfer example (e.g. appointment cancellation condition).

## N08.03 — Tổ chức và quản lý công việc

### Required knowledge and depth

- Explain the purpose of work items and tracking; Ticket/Issue as general tracking terms in many tools (not necessarily a defect). Epic, Feature, User Story, Task, Subtask, Bug as common conventions: large initiative, capability, user value, work to perform, smaller work unit and reported issue respectively. Explain relationships and why actual hierarchy/type labels differ; a reported bug is not automatically a confirmed cause or defect.
- Backlog versus selected/planned work; priority as relative order/importance in context, not automatically severity. Assignee, Reporter, Status, Priority, description, related items/dependency. Show how a tester reads the actual record, expected scope and relevant relationships; no requirement to master Jira or another tool.
- Illustrate To Do, In Progress, Done and Blocked (which may be a status or flag). Explain dependency versus blocker; a prerequisite can exist without currently blocking work. Status reflects a team's recorded workflow, not automatic proof of testing, acceptance or release. Distinguish work item from its assignee and status from priority.
- Provide an intelligible example hierarchy: online shopping initiative, cart/payment features, user stories for cart operations and card payment, frontend/backend/API/testing tasks as appropriate; show a reported issue linked to the relevant story and a dependency. Explain what a tester can infer and what remains unverified. Avoid presenting a fixed universal hierarchy or separate tester handoff.

### Application and learning evidence

Show a readable small original backlog/board or work-item artifact with concrete labels, relations, descriptions/status and a believable blocker (e.g. payment test sandbox unavailable). Learner can locate the item associated with a feature, classify its purpose, identify who reported/owns it, interpret priority/status and explain a next action without inferring successful testing from Done. Use a compact alternate example for transfer. A diagram or board must teach the relationship/flow, not merely decorate a list of terms. No live project, mandatory Jira account, vendor-specific administration or project-management system.

## N08.04 — Phối hợp trong đội phát triển phần mềm

### Required knowledge and depth

- Explain shared goal and collaboration across discovery, clarification, design, development, testing, feedback and delivery. Connect to N07 iterative/concurrent activity: not a mandatory one-way chain or separate late testing phase. Distinguish individual contribution from collective product/quality responsibility and actual decision authority.
- Walk through a synthetic discount-code feature from product intent and priority, through business rules, UI design, implementation and verification to feedback. Show tangible artifacts and contributions from PO, BA, designer, developer, tester and relevant operational roles only when appropriate. Show how one ambiguity (e.g. minimum order value before or after another discount) affects the feature and how it is clarified and captured in the agreed work item/requirement. Include changed information or a dependency and the effect on ongoing work.
- Explain a tester's useful communication: identify the relevant story/AC or missing rule; describe what was observed in its context, expected behavior if agreed, and uncertainty; ask a focused question or flag a dependency/blocker to the relevant people; record the agreed clarification or next action in the relevant artifact. Do not assert a root cause or blame a role without evidence. Distinguish observation, assumption and decision. Use constructive examples contrasting vague communication with actionable communication, without formal defect reporting/test management depth.
- Show how feedback can cause refinement and re-verification, and why a design, item status or successful individual check alone does not prove readiness. Explain context-dependent ownership and escalation rather than inventing universal approval rights.

### Application and learning evidence

Provide a worked end-to-end example with the source requirement, a specific ambiguity or observed result, cross-role conversation, recorded decision/change and its effect on the work. The learner should be able to interpret a fresh scenario, identify missing information and who should participate, formulate a concise evidence-based question and separate a dependency/blocker from a confirmed defect. The worked example must demonstrate actual collaboration, not repeat a list of roles from N08.01.

## Boundaries and knowledge sources

N07 owns lifecycle/development approaches; N08 owns organization, requirements/AC, work items and collaboration; N09 owns environments, version control, build, deployment and release. F01 deepens QA/testing and whole-team testing; F03 owns formal static/requirement review; F04 owns test conditions/cases, collaboration-based test design, formal AC/test techniques; F05 owns defect reporting/management, risk/progress and test planning; F07 owns practical tool workflow (Jira/TestRail or alternatives); Quality Engineering and Test Management deepen organizational delivery and strategy. Cross-reference rather than duplicate. No mandatory programming, specialist role certification, external subscription, developer environment, live project or new engine. Use original synthetic examples and authorized data only.

CP must verify authoritative sources for framework-specific accountabilities (e.g. official Scrum Guide), requirements/business analysis terminology and work item terminology (e.g. representative tool documentation). Clearly distinguish an illustrative convention from a universal principle; do not treat one vendor's issue hierarchy or one organization's job descriptions as normative. Cite verified, relevant references using current CP standards. QP/PP reuse the same verified knowledge and assumptions.

## Deliverables and N08-specific quality acceptance

- **CP:** one overview, four ordered canonical Vietnamese lessons and four independently readable summaries/PDFs using existing shared components. Introduce English terminology with natural Vietnamese gloss; use examples, meaningful diagrams/comparisons/artifacts and plain-language explanations where they aid understanding. Each required material concept must be explained (what it means, why it exists, how it relates to other concepts, and a concrete realistic application/limitation where material), not merely named in a definition list, table or takeaway. Establish prerequisites before use. Examples must show actual data/rules/work-item relationships and reasoning, not placeholder scenarios. A recurring shopping context may connect the lessons, but meaningful contrasting contexts must enable transfer. Follow CP-R13 and PED-01–04. Do not impose fixed lengths, headings, media counts, component quotas or duplicate prose; depth is assessed through actual comprehension and application.
- **QP:** shared Question Bank at question-bank/newbie/n08/, four lesson assessments and one cumulative module assessment under existing CA-03 contracts. Cover the approved lesson outcomes collectively; test role/decision boundaries, interpretation of requirement/AC and work items, and collaboration in realistic scenarios. Include plausible misconception-based distractors, unambiguous context and reasoned explanations consistent with CP; do not assess undocumented assumptions, ambiguous company conventions, or specialist detail outside the taught scope. Preserve stable IDs, semantic versioning, coverage and Draft isolation; Supabase runtime source.
- **PP:** PP-01 independently decides need/count/form; nonbinding idea **Software Project Workspace** with a synthetic shopping project: interpret a small board (To Do/In Progress/Done), identify/classify items and relationships, read story/AC, recognize a blocker and choose the people/question to clarify. Observable actions and feedback should explain why choices fit the supplied context rather than reward rote labels. Inline, external or standalone practice using existing contracts may suffice; document rationale and evidence of feasibility/learning value, including if no standalone exercise. No mandatory project-management engine, new backend/schema/dependency or external account; Mít reviews rationale internally.
- **Independent educational review:** apply existing CP-08/EDU-01–11 to actual Summary/PDF and MDX, not plans or checklist completion. For each of the four lessons, show concrete locations of required coverage, explanation of key relationships and at least one genuine scenario/application with reasoning, plus evidence of aligned QP and applicable PP. A reviewer should be able to answer the lesson's application/outcome checks above from the lesson itself, without external specialist knowledge or guessing. Flag superficial coverage, unexplained jargon, examples without observable detail/reasoning, unsupported role/hierarchy assertions, missing transfer, conflicting explanations or PDF/bank misalignment as material when they prevent outcomes; correct in-scope material findings before PO acceptance and reverify affected outputs.
- **QA evidence:** compact lesson-by-lesson outcome/evidence mapping in existing CP/parent verification evidence (no separate mandated file), including concrete reviewer findings, fixes and verification, QP coverage/ambiguity checks, PP decision and integrated learner journey. No numeric length proxy or self-review substituted for independent review. If independent capability/evidence is unavailable, report the limitation and apply existing gate; do not assert PASS. Preview Pack must allow PO to inspect the actual full content, not just show an overview or selected headings; follow MP requirements with accessible evidence and manifest.

## Delivery boundary

Follow the current [Module Delivery](../../docs/delivery/module-delivery.md), [publication](../../docs/delivery/publication/publication-standard.md) and [acceptance](../../docs/engineering/modules/content/validation-acceptance.md) rules. The [original approved blueprint and task-specific delivery decision](https://github.com/dnk22/tester-roadmap/blob/3be6a96cc3d2a3b91ce109d0474addf151e4233a/docs/curriculum/newbie/n08-software-development-organization.md) remains immutable. Review exact task scope and approved exceptions from the [task index](../../execution/task-index.md); no execution, reopening, or publication authority is conferred here.
