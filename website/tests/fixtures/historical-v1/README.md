# Historical v1 regression inputs

This harness retains the pre-cutover Dexie runtime and WEB-01 validators solely to exercise upgrade and historical contracts in tests. No production entry imports these files. The active runtime retains the shared schema declarations needed for v1 → v2 upgrade, not the retired Demo graders or v1 persistence host.

- The v2 browser fixture opens the original database class to verify genuine upgrade, blocked old connections, and owner fencing.
- The historical unit suites still exercise grading predicates, immutable DTO parsing, owner and history isolation, retry/discard, and import rules. They do not certify the target runtime.
- The ordinary static smoke and artifact checks own target route/legacy exclusion. The separate exact Supabase browser suite owns current Auth, Data API, Quiz and Practice behavior. No fixture catalog or bank can be included in an ordinary build.
