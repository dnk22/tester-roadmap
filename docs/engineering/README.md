# Product Engineering

<!-- docs-graph -->
```json
{
  "id": "PRODUCT-ENGINEERING",
  "kind": "router",
  "related": [
    "TECHNOLOGY-STACK",
    "WEBSITE-ARCHITECTURE",
    "CODING",
    "LESSON-CONTENT-DESIGN-SYSTEM",
    "PRACTICE-UI-DESIGN-SYSTEM",
    "ENG-04",
    "CONTENT-ARCHITECTURE",
    "FEATURE-MAP"
  ]
}
```
<!-- /docs-graph -->

Standing engineering rules approved by PO. Load only relevant role/assignment context. PE-01 [Technology](standards/technology-stack.md), PE-02 [Architecture](standards/project-architecture.md), PE-03 [Coding](standards/coding-standards.md), PE-04 [Components](standards/component-standards.md), PE-05 [UI](ui/design-system.md), PE-06 [Data](data/data-architecture.md), PE-07 [Content](modules/content/content-architecture.md), [Learning](modules/learning/learning-engine.md), [Quiz](modules/quiz/quiz-engine.md), [Practice](modules/practice/practice-engine.md), [Auth](modules/auth/auth-architecture.md).
For source entry points and existing smoke checks, see the optional [Feature map](feature-map.md).

Use deterministic existing CI/tests for machine-checkable rules; independent reviewers evaluate semantic quality and inspect evidence. Execution history is not part of the engineering graph. No code implementation, deployment or new scope is authorized by reorganizing docs.

Historical approval and evidence (not required reading): [pre-refactor tree](https://github.com/dnk22/tester-roadmap/tree/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs).
