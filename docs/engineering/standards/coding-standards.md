# Coding standards

<!-- docs-graph -->
```json
{
  "id": "CODING",
  "kind": "standard"
}
```
<!-- /docs-graph -->

## Code and ownership
Use strict TypeScript, narrow types, validation at input boundaries, explicit empty/error handling; avoid unchecked any, unsafe casts, non-null assertions and duplicate contracts. Prefer pure functions for logic and local state for interactions. Component PascalCase, hooks useSomething.ts, utilities camelCase.ts, constants UPPER_SNAKE_CASE, stable content/routes/assets kebab-case, descriptive event names and clear imports. Avoid cyclic dependencies. Keep business logic, storage and UI responsibilities separate. No arbitrary file/line counts or speculative abstractions. Delete obsolete code in authorized scope only.

## Comment policy
Agents MUST NOT add comments that explain or narrate implementation code. Use descriptive names, clear types, small cohesive functions and tests. Do not add redundant inline comments, explanatory block comments or JSDoc describing obvious implementation. Mandatory license notices, tool directives and externally required machine annotations remain valid. Do not remove existing comments in this documentation refactor; existing code cleanup belongs to a separate task.

## Reliability
Handle validation, auth/permission, network, data consistency and unexpected failures explicitly. Do not silently swallow failures, expose raw sensitive errors, fabricate confirmed success or retry without a bound. Preserve account identity and stale-response fencing; SDK owns session persistence; no manual passwords/tokens in app storage or logs. No arbitrary unsanitized HTML. Preserve applied migrations and current data.

## Engineering checks
Use existing typecheck, formatting, validators, unit/regression tests, build and browser tests. Automate deterministic checks in existing scripts/CI where feasible; do not assign an AI reviewer to repeat machine-verifiable checks. Verify actual behavior for changed contracts; never weaken tests to pass. Review semantic correctness, architecture fit, usability and evidence independently. Code comments are enforced in review until an appropriate code-based check is approved; no blanket comment scan that mistakes existing comments or directives for violations. See [Technology stack](technology-stack.md), [Component standards](component-standards.md) and [Design system](../ui/design-system.md).
