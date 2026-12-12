#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
name=01-roadmap-architecture
mkdir -p docs
html=$(mktemp --suffix=.html)
trap 'rm -f "$html"' EXIT
pandoc "sources/$name.md" -s --metadata pagetitle='Roadmap Architecture' -o "$html"
weasyprint -s scripts/pdf.css "$html" "docs/$name.pdf"
