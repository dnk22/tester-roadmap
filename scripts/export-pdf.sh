#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
base=docs/01-roadmap-architecture/roadmap-architecture
html=$(mktemp --suffix=.html)
trap 'rm -f "$html"' EXIT
pandoc "$base.md" -s --metadata pagetitle='Roadmap Architecture' -o "$html"
weasyprint -s scripts/pdf.css "$html" "$base.pdf"
