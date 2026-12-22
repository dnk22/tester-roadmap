# N06 — Identity & Access Fundamentals — Module Blueprint v1.0

PO approved 2026-12-19 ICT (TesterLab conversation: acceptance of the four-lesson proposal and request to update Git). Domain Newbie; aspiring software testers without IT background. This is the curriculum skeleton, not authored lessons, assessment or simulator specification. Follow [CP](../../content-production/lesson/README.md), [QP](../../content-production/question/README.md) and [PP](../../content-production/practice/README.md).

## Purpose and depth

Understand user identity, accounts, authentication, login state and authorization. Explain illustrative login/use/logout flows and recognize access anomalies against requirements without unsupported root-cause claims. Teach technology first, then tester application under CP-R13 and PED-01–04.

| Lesson | Canonical ID / slug | Core knowledge and intended outcome |
| --- | --- | --- |
| N06.01 — Người dùng, định danh và tài khoản | newbie-n06-user-identity-account / user-identity-account | User versus account; guest and registered user; user ID, username, email, phone; identifiers versus authentication information; registration, activation, lock, disable and deletion as requirement-dependent account lifecycle states. |
| N06.02 — Xác thực người dùng | newbie-n06-authentication / authentication | Authentication; passwords, OTP, MFA, biometrics; third-party sign-in and SSO at recognition depth; illustrative login, recovery and password reset; successful and failed authentication. Distinguish factors from methods and avoid assuming all OTP flows are MFA. |
| N06.03 — Session, Cookie và Token | newbie-n06-session-cookie-token / session-cookie-token | Login state, session and session ID, cookie purposes, access/refresh tokens, expiration, Remember Me, logout and multiple devices. Cookies are not sessions; tokens need not be JWTs; logout effects depend on design and requirements. No universal session/token architecture. |
| N06.04 — Phân quyền và kiểm soát truy cập | newbie-n06-authorization-access-control / authorization-access-control | Authentication versus authorization; roles, permissions, introductory RBAC, function and data scope, ownership; frontend visibility versus backend enforcement; HTTP 401/403 in access context, with contract-dependent behavior. Compare allowed and denied actions and data across synthetic accounts. |

Module identity: newbie-n06; slug identity-access-fundamentals; order 6; Vietnamese title **Nền tảng về định danh và quyền truy cập**. Validate technical identities against actual registry/schema before authoring; escalate genuine conflicts.

## Boundaries

N03 owns application components; N04 owns HTTP/API communication; N05 owns data representation/storage/flow; N06 owns identity and access. Cross-reference rather than duplicate. Defer OAuth 2.0/OIDC internals, cryptography/password hashing, JWT internals, CSRF, ABAC/policy engines, IDOR/BOLA/privilege escalation and specialist Security Testing. No mandatory programming, real credentials, live systems, unauthorized access or exploit exercises. Use controlled synthetic examples. Teach that successful authentication does not imply authorization, and hiding UI does not enforce access.

## Deliverables

- CP: one module overview, four ordered Vietnamese lessons, four independently readable summaries/PDFs, verified shared knowledge and existing shared components.
- QP: shared Question Bank at question-bank/newbie/n06/, four lesson assessments and one cumulative module assessment under existing CA-03 contracts; assess interpretation and evidence rather than rote syntax. Stable IDs, semantic versioning, Draft isolation; Supabase runtime source.
- PP: PP-01 decides need/count/form; nonbinding idea **Identity & Access Observation Lab** with simulated order management, synthetic accounts/roles, login/logout, expiry, function and data-scope observations. No formal test-case design requirement, new backend/schema/engine/dependency or live access. Mít reviews rationale internally.

## Delivery and acceptance

Follow [Module Delivery v2.0](../../workflows/module-delivery/content-module-delivery-workflow-v2.0.md), MP-01–03 Preview Pack, [publication](../../publication/content-publication.md) and [acceptance](../../engineering/modules/content/validation-acceptance.md). One N06-DEVELOPMENT parent, branch content/n06, one source content PR to dev. CP/QP/PP internal workstreams, verified shared knowledge, independent educational/technical QA and non-author review of exact candidate, actual applicable Website/Database CI, targeted browser/functional verification and authentic Preview Pack attached to parent record before IN_REVIEW. PO review and explicit merge. Remain Draft until separate authorized publication. N05 source INTEGRATED first; reconcile publication priority and claims. No shared engine/schema/CI/hosted/DB/PROD changes, self-merge, publication authority or N07–N09 detailed authoring admission.
