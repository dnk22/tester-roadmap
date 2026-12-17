# CA-06 — Content Versioning & Internationalization v0.3

<!-- docs-graph -->
```json
{
  "id": "CA-06",
  "kind": "policy"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved revised VER01–VER13 and I18N01–I18N15. Logical design only; CONTENT-ARCH remains DRAFT for implementation. Applies first to Newbie/Foundation. No legacy runtime, speculative compatibility engine or migration of disposable pre-release user data. Existing applied SQL migrations remain immutable; real production data and external contracts require review before destructive changes.

## Versioning

Stable semantic content IDs are independent of title, slug, order, locale and version; never recycle an ID for a different learning objective. Positive increasing integer logical versions from 1 for Lesson, Question, Practice Definition, Assessment Definition and interactive/practice engine contracts as appropriate. Domain/module overview and references use Git history rather than separate business versions. Physical encoding, schema and allocation pending. Separate content version (semantic learning/assessment/task change), assessment version (scope/rules), engine version (incompatible config/submission/behavior contract), and site release revision. Pure CSS/refactor, spelling, equivalent translation, title/slug, and illustrative additions that do not change semantics do not require business version increments. Material changes to question meaning/options/correct answer, lesson knowledge or practice requirements/seeded behavior affecting tasks/results increment relevant content version. Incompatible engine contracts increment engine version. Do not increase assessment version for routine bank edits/additions alone; increase when assessed learning scope, published lesson membership or grading/assessment rules materially change. No universal version service or version comparison UI. Git history plus necessary DB revisions/snapshots suffice.

## Progress and assessment applicability

Lesson and practice completion remain monotonic by stable ID under BE-02. Ordinary edits, translations, later failures and new questions do not reset lesson/practice completion. New learning objective replacing a lesson gets a new ID. Current progress counts only published entities with published ancestors; archived content excluded from numerator and denominator, historical outcomes retained per retention. Zero eligible content is unavailable, not 100%. Do not conflate historical completion with current curriculum completeness.

Derive module completion from nonempty current published lesson set all completed AND durable designated module quiz pass applicable to current assessment version. Changing lesson membership (addition/removal/archive) or actual assessed scope/rules increments module assessment version; prior pass retained as historical evidence, not valid for current scope. Even removing a lesson may require new module quiz: deliberately simple rather than a compatibility matrix. Reordering, translations, illustrations and routine bank changes do not invalidate it. Preserve durable module pass independent of bounded attempts, do not downgrade on later failure of same version, do not mark individual lessons complete from module quiz. A previously assigned old-version module quiz can be graded while valid but cannot grant pass for a newer version. Exact persistence/import/version allocation and zero-lesson handling physical contract pending.

Question progress preserves lifetime counts, latest recorded result/version and historical grades. If the current semantic version differs from last answered version, derive needs-review separately; unanswered still means no answer ever, current correct/incorrect require matching version for display of current understanding. No regrading history. Exact current-version accuracy/coverage denominator and interaction with existing INCORRECT/UNANSWERED Custom Quiz modes require explicit physical/read-model acceptance; do not silently redefine those CA-03 modes.

Quiz assignment fixes ordered question IDs, semantic versions, option IDs/order and presentation. Account retains authoritative server snapshot including grading/feedback and grades original version, even after ordinary bank edits. Guest retains local presentation-only snapshot and calls public read-only server grade_quiz against current eligible versions; reject whole request if assigned version unavailable/stale/ineligible, explicit restart; no silent substitution, old-version grading or local offline grading. New assignment uses current eligible published revisions. Refresh or language switch must not resample. Account owner/attempt binding and server exact-set validation, Guest local full-set validation and idempotent local commit after response. Historical result remains original; missing history content honest summary, no fabrication. Expired, revoked or incompatible assignment requires restart; seven-day validity per ENG-02/04. Exact snapshot size, local draft/retry and publication locking remain INT-05/07. No permanent version archive or secure examination claims. Preserve BE-02 bounded history/counters/artifacts. See WEB-04 v1.3 and ENG-04 v0.3.

Practice attempts record performed definition version and compatible engine contract. Grading uses supported version; never trust client PASSED or silently grade different requirement. Incompatible local draft can be restarted with clear notice; no deletion of submitted result or saved artifact. Do not retain arbitrary old executable engines solely for compatibility. Same Guest/Account business rules.

## Localization

Keep existing typed UI i18n VI/EN and shared locale preference; separate UI strings from learning content. One canonical ID, parent relationships, order, stable slug (prefer English descriptive slug shared across locales), semantic version, options IDs, correct answers and practice model/config across languages. Translate title/description/body, question stem/option text/explanation, practice requirements/tasks/hints/feedback and reference metadata where appropriate; actual resource language remains accurate. No duplicate curriculum, bank, attempts, progress, bookmarks or history for locales. VI canonical initial learning language; EN optional for first release. Complete VI content and complete usable VI/EN product shell remain required. EN translation approved for current semantic version only; missing or stale translation falls back to whole coherent VI content unit with explicit localized notice, not misleading mixed stem/options/explanation or fake English SEO. For quiz snapshot, use available translation matching assigned version or retain original assigned language with notice; never substitute another revision. Retain draft answers/compatible workspace state on locale changes, no new attempt. Natural Vietnamese prose retains necessary English technical terms with smaller parenthetical Vietnamese explanations as CA-02.4; English prose normal. Product Terminology binding.

Git locale variants share canonical metadata/identity; locale route layout must be verified against Starlight during implementation. Question translation JSONB is preferred for VI/EN initial scope, not yet a physical DB decision; validate option-ID completeness, equivalent meaning, same correct-answer set, translation content-version applicability and safe Markdown. Prefer common grading fields with locale-specific display data. Practice uses shared component/model and localized definition/instructions. No independent Translation Management System, automatic runtime translation, new i18n library, multi-level editorial workflow or speculative locale-specific slugs.

## Approved decisions

| ID | AGREED |
|---|---|
| VER01 | Stable identity independent of version/locale |
| VER02 | Increasing integer logical versions |
| VER03 | Separate content, assessment, engine versions |
| VER04 | No semantic version bump for purely presentational edits |
| VER05 | Monotonic lesson completion by stable ID |
| VER06 | Current published content denominator |
| VER07 | Current assessment version required for module pass |
| VER08 | Preserve historical outcomes; no regrading |
| VER09 | Fixed assignment snapshot |
| VER10 | Changed question semantic version needs review |
| VER11 | Practice attempt version |
| VER12 | Explicit incompatible draft restart, preserve submitted data |
| VER13 | No version management service |
| I18N01 | VI/EN existing i18n |
| I18N02 | Separate UI/content localization |
| I18N03 | One content identity |
| I18N04 | Shared progress/history/bookmarks |
| I18N05 | VI initial canonical learning language |
| I18N06 | EN learning translation not publication gate |
| I18N07 | Explicit VI fallback |
| I18N08 | Shared option IDs/answers |
| I18N09 | Shared practice component/logic |
| I18N10 | Translation matches semantic content version |
| I18N11 | Product Terminology and bilingual prose |
| I18N12 | Shared slug preferred |
| I18N13 | JSONB question translation preferred; physical schema pending |
| I18N14 | Language switch preserves quiz/practice state |
| I18N15 | No translation management system |

CA-07 publication policy agreed; next CA-08 validation/acceptance. No code, DB mutation, official authoring, implementation task or release authorized.

Revision v0.3 (2026-12-13 ICT): PO approves server grading for Guest, current-version-only read-only RPC and explicit restart on version mismatch; Account fixed snapshot unchanged.
