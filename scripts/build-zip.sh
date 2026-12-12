#!/usr/bin/env bash
# Builds the public zip of the marketplace: mantar-code-guru-<version>.zip
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
version="$(node -p "require('$root/plugins/mantar-code-guru/.claude-plugin/plugin.json').version")"
out="${1:-$root/dist}"; mkdir -p "$out"
stage="$(mktemp -d)"; trap 'rm -rf "$stage"' EXIT
mkdir "$stage/mantar-plugins"
(cd "$root" && tar cf - --exclude .git --exclude dist --exclude coverage --exclude docs --exclude 'plugins/mantar-code-guru/evals' --exclude .DS_Store --exclude scripts/build-zip.sh .) | (cd "$stage/mantar-plugins" && tar xf -)
cp "$root/INSTALL-PROMPT.md" "$stage/mantar-plugins/" 2>/dev/null || true
(cd "$stage" && zip -qr "$out/mantar-code-guru-$version.zip" mantar-plugins)
echo "$out/mantar-code-guru-$version.zip"
