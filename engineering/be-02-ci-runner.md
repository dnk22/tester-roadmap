# BE-02-CI — Disposable Database CI runner

The original PR run [48937587446](https://github.com/dnk22/tester-roadmap/actions/runs/48937587446) failed binding the default host port 54322. The dev run [48937635944](https://github.com/dnk22/tester-roadmap/actions/runs/48937635944) replayed the migrations but aborted tests 001 and 009: the `postgres` migration owner deliberately has ADMIN-only writer membership, not the right to `SET ROLE` to the writer. Making that membership usable by `postgres` would change the approved security design.

## Reproduce on a disposable Linux runner

Requirements: local Docker Engine, pinned repository Node, Python 3, Perl `prove`, Bash and GNU `sha256sum`. Run from the repository root:

```bash
node website/scripts/verify-demo-registry.mjs
bash supabase/ci/run-database-ci.sh
```

The script creates a fresh unlinked project directory, a unique project/container ID and a runner-assigned database port instead of 54322. Supabase CLI 3.6.0 provisions the local Postgres 17 provider fixture without application migrations; Auth's database objects still come from the provider fixture. The script verifies the migration login and applicable managed-role restrictions, copies exact SQL files, applies them with `migration up --local` as the ordinary `postgres` login, and compares the ledger to the sorted input files. The manifest pins the eleven already-applied BE-02 files from `4248186` without excluding future approved migrations from replay.

Perl `prove` executes the original SQL files with `psql` over the named container's Unix socket as the existing disposable `supabase_admin` login. Individual tests switch to the original application/client roles as written and roll back. No elevated execution of application migrations and no extra role membership or ACL are added for tests. The job requires the original 9 files / 96 assertions at minimum, compares role/ACL/RLS checks before and after, then runs local Database Advisors at the existing ERROR failure threshold (also logs INFO/WARN). The exit handler stops and removes the named project only, including on test failures. No linked project, hosted connection string or hosted credentials are needed.

This job validates database regressions, not a new live Hosted DEV integration. It does not activate stable DEV, change migrations, or modify website runtime behavior.
