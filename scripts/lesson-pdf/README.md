# Lesson PDF developer CLI

Approved contract: [Lesson PDF Pipeline v1.0](../../sources/specifications/lesson-pdf-pipeline.md). No CI export, automatic commit, Vercel renderer, or UI/backfill in PDF-01–05.

## Setup (Linux/macOS)

- Use Node/pnpm pinned by website; run `cd website && pnpm install --frozen-lockfile` first. Fontsource assets are reused from the pinned website dependencies (Be Vietnam Pro, JetBrains Mono Variable, including Vietnamese subsets). They are not downloaded at render time.
- Install Python 3.12 or 3.13, Pandoc **3.1.11.1** (official release binary), and WeasyPrint native dependencies: Pango, HarfBuzz, Fontconfig and the platform libraries from the WeasyPrint installation guide. On Debian/Ubuntu install `libpango-1.0-0 libpangoft2-1.0-0 libharfbuzz-subset0 libfontconfig1` where available; macOS Homebrew: `brew install pango libffi fontconfig`. Use the platform's equivalent package names if needed.
- From repository root: `python3 -m venv .venv-pdf`, `source .venv-pdf/bin/activate`, `python -m pip install -r scripts/lesson-pdf/requirements.txt`. The same virtual environment must be active when using package commands. CI installs only requirements-validation.txt.

## Commands (run inside website/)

```sh
pnpm pdf:generate --lesson newbie-n01-cpu-ram-storage
pnpm pdf:generate --module newbie-n01
pnpm pdf:generate --all
pnpm pdf:generate --all --force
pnpm pdf:validate
pnpm pdf:validate --lesson newbie-n01-cpu-ram-storage
pnpm build
pnpm pdf:validate --dist
```

Scope resolves approved locale variants by lesson/module ID; missing requested sources are errors. Generation requires matching MDX and registry identity; source-only approval commits on dev are allowed without PDF and skipped by unscoped --all. PDF links may be HTTP(S), mailto or document fragments; use verified absolute references rather than local file links. After acceptance, developer commits generated PDF and manifest with the Lesson PR; do not change approved summary content. Current outputs skip rendering; changed Markdown/template/generator/dependency/font/local image inputs force regeneration. A changed shared image conservatively invalidates all PDF resources. Explicit force overrides skip. Toolchain/library pins and native setup reduce drift; binary equality across OS versions is not promised.

## Layout and publication

- Summary: sources/learning/<domain>/<module>/<slug>.<locale>.md.
- Published: website/public/resources/pdf/learning/<domain>/<module>/<slug>.<locale>.pdf.
- Draft/archived: resources/lesson-pdf/staged/<domain>/<module>/<slug>.<locale>.pdf (outside Astro's static tree).
- Per-lesson manifest: resources/lesson-pdf/manifest/<domain>/<module>/<slug>.<locale>.json (outside public). Avoid shared manifest conflicts across parallel lesson PRs.
- The folder module segment strips the domain prefix from moduleId, e.g. newbie-n01 -> n01. If there is no matching prefix, use full moduleId. Registry is resolved using the actual canonical website validation, including canonical ancestry and applicable EN translation.
- When publication status changes, rerun generator after updating MDX metadata. A current staged PDF moves to public with the same bytes; outdated PDF regenerates. The former location is removed. Do not commit both. Staging excludes the public build, not access to public Git.
- For deleted or renamed summaries, remove corresponding obsolete manifest/PDF with a reviewed git rm; generator/validator reports orphan files rather than silently deleting arbitrary files. Generate the new path when relevant. Existing published semantic content updates must integrate changed Summary, MDX and PDF atomically in the same reviewed candidate (do not merge stale public assets).
- policy.json defaults to disabled, with explicit N01 exemptions. After PO acceptance activate completeness for new published canonical lessons by a reviewed policy update; EN is optional but generated EN must be current. Remove N01 exemptions only in accepted PDF-07 scope. Existing output validation always runs. Source-only approvals without MDX/output do not fail completeness. Missing PDF for a draft is reviewed in Lesson PR DoD; not a public-release failure.
- All assets must be local, authorized and within sources/learning or website/src/assets/learning, with safe Markdown syntax. No network access for images/fonts. CI checks hashes, identity, paths, PDF structure and built inventory; visual/semantic quality still requires review. No automatic Git operations.

## Tests and acceptance

From repository root with venv active:

```sh
python -m unittest discover -s scripts/lesson-pdf/tests
python scripts/lesson-pdf/tests/render_fixture.py --output /tmp/testerlab-pdf-fixture.pdf
```

Unit tests use synthetic PDF streams (not actual published document generation), isolated temporary trees and a fake renderer to validate CLI lifecycle. The second command is a manual actual-renderer test with Vietnamese text, tables spanning pages, SVG, lists, long code, link and footer. Open the output, inspect each page for text extraction, fonts, pagination, overflow and print/mobile reading. Record Linux/macOS actual evidence separately. Fixture files never go into public. No official N01 content is generated by these tests. PDF-06 UI and PDF-07 N01 remain deferred.
