# N02 — Internet & Networking — Module Blueprint v1.1

PO approved 2026-12-17 ICT. v1.1 changes delivery and Practice autonomy only; four lessons, identities, knowledge and boundaries unchanged. Domain Newbie; audience aspiring software testers with no IT background. This is the approved curriculum skeleton, not authored lessons, an assessment blueprint, a UI design or a simulator specification. Develop details via [CP v2.2](../../docs/content-production/lesson/README.md), [QP v1.0](../../docs/content-production/question/README.md) and [PP v1.0](../../docs/content-production/practice/README.md).

## Purpose and depth

Understand how devices and applications communicate over networks, recognize connection components, and understand common connectivity symptoms in software testing. Teach understanding, recognition, explanation and basic observation. No programming, network administration, mandatory terminal or developer setup. N01 knowledge is useful, not an access gate.

| Lesson | Canonical ID / slug | Core knowledge and intended outcome |
| --- | --- | --- |
| N02.01 — Mạng máy tính và Internet | newbie-n02-networks-internet / networks-internet | Local network, Internet, Wi-Fi, mobile network, connections between devices. Explain why Wi-Fi connection is not proof of Internet or application availability. |
| N02.02 — Địa chỉ và điểm kết nối | newbie-n02-addresses-connection / addresses-connection | IP, domain, DNS, port, localhost: roles and differences. Interpret an address supplied for a test environment; understand that localhost refers to the current host/environment. |
| N02.03 — Giao tiếp Client–Server | newbie-n02-client-server / client-server | Client, server, protocol, sending/receiving data. Explain a simple application communication flow without assuming every architecture is identical. |
| N02.04 — Chất lượng kết nối và lỗi mạng | newbie-n02-connection-quality / connection-quality | Transfer speed, latency, slow/unstable connection, disconnection, timeout, recovery. Recognize visible symptoms, describe test conditions and distinguish observations from hypotheses; timeout alone does not identify root cause. |

Module identity: newbie-n02; slug internet-networking; order 2; Vietnamese title **Internet và mạng máy tính**. Lesson order as above; initial versions per existing canonical contracts. Stable technical identifiers are assigned for the three workflows to share; validate actual schema and collisions before authoring, escalate a genuine conflict before changing identities.

Out of scope: NAT, DHCP, subnet/CIDR calculations, detailed OSI, TCP handshake, routing, firewall configuration, DNS records, network engineering, deep performance testing. TCP/UDP only optional recognition if useful, not required learning or assessment objectives. Do not turn N02 into a full-stack or networking course.

Boundaries: N01 owns computer/OS basics; N02 owns connection and basic communication; N03 owns software/application components and responsibilities; N04 owns URL/Web/HTTP/HTTPS/API details. Later domains deepen technical testing. Brief cross-references are fine; no duplicated curriculum.

## Deliverables

- CP: one module overview, four ordered canonical Vietnamese lessons and four recall summaries/PDF resources using the current shared lesson components and PDF pipeline. Research, examples, visuals, detailed learning objectives within approved scope, instructional and presentation design belong to CP. Do not impose fixed section counts or N01's content template.
- QP: one shared-knowledge Question Bank covering the four lessons, four lesson assessments and one cumulative module assessment, using current CA-03 sampling, completion and coverage contracts. Reuse verified CP knowledge; no fixed question quota or mandatory assessment percentage beyond existing contracts. Prefer understanding and realistic tester situations to memorization. Canonical authoring bank question-bank/newbie/n02/; Supabase remains runtime source.
- PP: autonomously assess the need for practice from the verified CP knowledge and learner skills. The prior idea **Quan sát ứng dụng trong các điều kiện kết nối khác nhau** (normal, slow, disconnected and recovered connection) is a nonbinding starting point, not a required exercise or count. PP may select none, one or several suitable standalone activities, inline learning interaction or external practice; The assigned independent reviewer reviews rationale and blueprint. PP owns scenarios, tasks, guidance, UI and feedback within current contracts. Practice optional, skill/feedback-first, not another quiz or score gate. Existing client-first isolated synthetic sandbox; no required external tool, real external network probe, backend, schema, new general-purpose engine or dependency. Follow existing PP/CP gap approval rules for material changes.

## Delivery boundary

Follow the current [Module Delivery](../../docs/delivery/module-delivery.md), [publication](../../docs/delivery/publication/publication-standard.md) and [acceptance](../../docs/engineering/modules/content/validation-acceptance.md) rules. The [original approved blueprint and task-specific delivery decision](https://github.com/dnk22/tester-roadmap/blob/3be6a96cc3d2a3b91ce109d0474addf151e4233a/docs/curriculum/newbie/n02-internet-networking.md) remains immutable. Review exact task scope and approved exceptions from the [task index](../../execution/task-index.md); no execution, reopening, or publication authority is conferred here.

## Post-publication Lesson refinement

[N02 Learning Experience Refinement v1.1](n02-learning-experience-refinement.md) — PO-approved design, 2026-12-28 ICT, **NOT ADMITTED**. Retains this blueprint’s outcomes, identities, scope and accepted research. No task assignment or execution is authorized; await N01 completion/acceptance, PO-authorized integration of [CP language clarification #123](https://github.com/dnk22/tester-roadmap/pull/123), and separate explicit PO admission.
