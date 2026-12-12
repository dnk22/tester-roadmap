# BE-02 ERD — v1.2

Normative relationships; physical columns in database-schema.md. Auth tables provider-owned. Content IDs are stable logical references, not physical foreign keys to future CMS.

```mermaid
erDiagram
    AUTH_USERS ||--o{ LESSON_PROGRESS : owns
    AUTH_USERS ||--o{ QUESTION_PROGRESS : owns
    AUTH_USERS ||--o{ QUIZ_ATTEMPTS : owns
    QUIZ_ATTEMPTS ||--|{ QUIZ_ATTEMPT_ANSWERS : contains
    AUTH_USERS ||--o{ PRACTICE_PROGRESS : owns
    AUTH_USERS ||--o{ PRACTICE_ATTEMPTS : owns
    AUTH_USERS ||--o{ PRACTICE_ARTIFACTS : owns
    AUTH_USERS ||--o{ BOOKMARKS : owns
    AUTH_USERS ||--o{ ACTIVITY_DAILY : owns
    AUTH_USERS ||--o{ OPERATION_RECEIPTS : owns
    AUTH_USERS ||--o| USER_IMPORT_STATE : eligible
    AUTH_USERS { UUID id PK }
    LESSON_PROGRESS { UUID user_id PK,FK
        TEXT lesson_id PK
        TEXT status }
    QUESTION_PROGRESS { UUID user_id PK,FK
        TEXT question_id PK
        INTEGER attempt_count }
    QUIZ_ATTEMPTS { UUID id PK
        UUID user_id FK
        TEXT scope_id }
    QUIZ_ATTEMPT_ANSWERS { UUID attempt_id PK,FK
        TEXT question_id PK
        BOOLEAN is_correct }
    PRACTICE_PROGRESS { UUID user_id PK,FK
        TEXT practice_id PK }
    PRACTICE_ATTEMPTS { UUID id PK
        UUID user_id FK
        TEXT practice_id }
    PRACTICE_ARTIFACTS { UUID id PK
        UUID user_id FK
        TEXT practice_id }
    BOOKMARKS { UUID user_id PK,FK
        TEXT target_type PK
        TEXT target_id PK }
    ACTIVITY_DAILY { UUID user_id PK,FK
        DATE activity_date PK }
    OPERATION_RECEIPTS { UUID user_id PK,FK
        UUID operation_id PK }
    USER_IMPORT_STATE { UUID user_id PK,FK
        TEXT status }
    RETENTION_POLICIES { TEXT policy_key PK
        INTEGER quiz_history_limit
        INTEGER practice_history_limit }
    DEMO_CONTENT_REGISTRY { TEXT content_type PK
        TEXT content_id PK
        TEXT content_version PK }
```

platform: first nine user data tables; private: receipts, import state, policy, demo registry. api: read views/RPC only. All owner FK delete CASCADE; answers cascade on attempt deletion. Artifact and receipt deliberately independent of attempt lifetime. No phase/level materialized totals, no redundant activity events. Policy/registry have no user FK. Registry references validated by operation; not a real CMS. Local IndexedDB embeds quiz answers and does not mirror remote schema physically.
