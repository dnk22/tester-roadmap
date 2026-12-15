#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
export LC_ALL=C
# The 21 integrated paths and bytes are pinned from dev 6542869d4439a5848e54c533382d1fb2f4147607.
checksums=supabase/ci/integrated-migrations.sha256
mapfile -t baseline < <(cut -c 67- "$checksums")
[[ ${#baseline[@]} -eq 21 ]]
sha256sum --strict --check "$checksums"
migrations=(supabase/migrations/*.sql)
# A new migration must follow the integrated prefix, not be inserted into it.
diff -u <(printf '%s\n' "${baseline[@]}") <(printf '%s\n' "${migrations[@]:0:${#baseline[@]}}")
