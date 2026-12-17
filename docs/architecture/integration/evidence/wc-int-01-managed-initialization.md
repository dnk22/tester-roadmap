# WC-INT-01 — managed DEV initialization handoff

**Preparation only.** This is not a cutover authorization. Do not run a hosted write, change settings, merge or deploy until the independent review, all cutover gates, and an explicit Product Owner authorization for one exact source, project, operator and window. No PROD variant exists. No application runtime, exposed schema, grant, provider role or credential changes are needed for this publication path.

## Verification before operator use

- DEV Supabase project ref: `chqshdbntttxzrahlcma`. Select this project by ref in the authenticated Supabase dashboard. Independently verify DEV and PROD are distinct. Use only the exact project **direct** database endpoint from its Connect dialog and its downloaded CA; do not substitute a project alias, transaction pooler, tunnel, hosted fixture or shared connection profile.
- Use the existing managed PostgreSQL login `postgres`, on database `postgres`, with TLS hostname verification. The generated SQL checks the psql host/port and server port, database, current/session role and required non-superuser role properties; hosted SQL also checks SSL on the same server session. It does not prove the client validated the hostname unless the client uses the explicit `verify-full` configuration below. No fallback to an unverified TLS connection or insecure proxy. If the direct connection is unavailable (for example, operator has no route to its IPv6 endpoint), stop. Access in a read-only management connector is not proof of this direct operator path.
- This narrow generator accepts the **normal canonical source manifest** compiled at the exact Git SHA, no `--input`, no question-bank data, and targets only an empty, inactive registry. If the canonical release or the managed snapshot has any content rows or the registry is already active, stop for review; never clear state or use an earlier fixture. A normal empty registry at the approved SHA is not equivalent to an uninitialized state.
- Use the exact approved clean checkout, pinned Node/pnpm, the verified 21-entry migration ledger, and approved maintenance controls confirmed active immediately beforehand. Check local rehearsals and read-only preflight separately from actual DEV operator proof. During preparation, no hosted apply or settings change is allowed.

Provider documentation: [Direct PostgreSQL and TLS](https://supabase.com/docs/guides/database/connecting-to-postgres), [PostgreSQL SSL enforcement](https://supabase.com/docs/guides/platform/ssl-enforcement), [psql variables and commands](https://www.postgresql.org/docs/current/app-psql.html).

## Local operator preparation before the window

Prepare the approved clean checkout, install pinned dependencies and check that the offline generator emits its guarded snapshot query before closing traffic or applying any migrations. This subsection is local-only. Run from `website/` and use a restricted local folder outside the repository. Keep snapshot and generated SQL local; do not paste them or any credentials into chat, Git, CI logs or a public artifact. The helper is offline: it does not start psql, read any credentials, or automatically execute the SQL it emits. The existing `scripts/content/publication.mjs` continues to reject anything other than exact IPv4 loopback.

```bash
set -euo pipefail
umask 077
work=$(mktemp -d "${TMPDIR:-/tmp}/testerlab-managed-publication.XXXXXXXX")
test -n "$work"
target=hosted-dev:chqshdbntttxzrahlcma
# Set from the reviewed immutable cutover record, not from a mutable branch.
: "${APPROVED_SOURCE_SHA:?Set to the independently reviewed full Git commit}"
: "${VERIFIED_DEV_CA_FILE:?Set to the downloaded CA for only this DEV project}"
test "$(git rev-parse HEAD)" = "$APPROVED_SOURCE_SHA"
test -z "$(git status --porcelain)"
test -f "$VERIFIED_DEV_CA_FILE"
pnpm install --frozen-lockfile
node scripts/content/prepare-managed-initialization.mjs snapshot \
  --target "$target" > "$work/snapshot.sql"
```

## Live operator commands only after hosted window authorization

Use an interactive password prompt on the operator's own terminal; never put the password in the command line or a URL. The clean subprocess environment below deliberately excludes `PGHOSTADDR`, service/option overrides, and previously exported credentials. A vendor or operating-system credential manager can be used only if separately verified and scoped to this exact connection.

```bash
db_dev() {
  env -i PATH="$PATH" HOME="$HOME" LC_ALL=C \
    PGHOST=db.chqshdbntttxzrahlcma.supabase.co PGPORT=5432 \
    PGDATABASE=postgres PGUSER=postgres PGSSLMODE=verify-full \
    PGSSLROOTCERT="$VERIFIED_DEV_CA_FILE" PGGSSENCMODE=disable PGCONNECT_TIMEOUT=5 \
    psql -XAtqW -v ON_ERROR_STOP=1 "$@"
}
db_dev -f "$work/snapshot.sql" > "$work/snapshot.json"
node scripts/content/prepare-managed-initialization.mjs plan \
  --target "$target" --source-revision "$APPROVED_SOURCE_SHA" \
  --snapshot "$work/snapshot.json" --out "$work"
db_dev -f "$work/dry-run.sql" > "$work/dry-result.json"
```

Review `review.json` against the normal build's digest and exact SHA. It must have kind `INITIALIZE`, expected `null`, zero rows to insert/update/archive and bank revision `"0"`. The full **before** fingerprint binds the canonical private snapshot; the dry-run result must match the exact review fingerprint and report zero questions, lessons and modules. All dry-run calls execute read-only. Record the reviewed fingerprint and the SQL checksum locally. The specific operator must still have separate PO authority to execute before proceeding.

```bash
: "${REVIEWED_PUBLICATION_FINGERPRINT:?Set from the verified review, not a guessed value}"
node scripts/content/prepare-managed-initialization.mjs apply-sql \
  --target "$target" --source-revision "$APPROVED_SOURCE_SHA" \
  --snapshot "$work/snapshot.json" --dry-run-result "$work/dry-result.json" \
  --reviewed-fingerprint "$REVIEWED_PUBLICATION_FINGERPRINT" --out "$work"
shasum -a 256 "$work/apply.sql"
# Stop here until the operator confirms the verified target, active maintenance,
# exact candidate, this plan and apply checksum, and explicit cutover authority.
db_dev -f "$work/apply.sql" > "$work/apply-result.json"
db_dev -f "$work/snapshot.sql" > "$work/after.json"
```

Do not run the last two commands during FIX-03. The operator expects exactly one `PUBLISHED` result and a post-apply snapshot matching the reviewed source, schema/digest tuple and empty content. The private apply RPC reacquires the exclusive publication lock and rechecks expected state and fingerprint server-side, then commits the entire change atomically. If any target/role/TLS check fails, dry-run differs, lock expires, the connection is interrupted or the expected-state check refuses, stop and leave maintenance in place. On a disconnected or unknown apply, re-read the actual snapshot and ledger with the verified operator before attempting anything else; do not blindly rerun or drop data. Never use reset, migration repair, privilege changes or a fallback public RPC.

## Rehearsal and remaining evidence

`node --test tests/managed-publication-plan.test.ts` checks allowlist, read-only/query roles, changed input, reviewed provenance, empty scope and exact dry-run binding. The existing [Database CI workflow](../../../../.github/workflows/database-ci.yml) invokes `smoke-managed-publication.mjs` inside the isolated real Supabase browser job. That test checks wrong-target refusal against an actual PostgreSQL connection, successful local read-only dry run, exact initialization and rejection of reapplying a stale plan. It removes only its own exact test singleton in the disposable database before the separate full fixture journeys. It is not evidence for network reachability, operator access or actual mutation on Hosted DEV.
