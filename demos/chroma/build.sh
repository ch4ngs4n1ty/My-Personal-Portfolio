#!/usr/bin/env bash
# Rebuilds public/chroma from a checkout of github.com/ch4ngs4n1ty/Chroma.
# Usage: demos/chroma/build.sh /path/to/Chroma
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
ui="$(cd "${1:?path to a Chroma checkout}/ufund-ui" && pwd)"
out="$here/../../public/chroma"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# build in a copy so the Chroma checkout stays untouched
cp -r "$ui/src" "$ui"/*.json "$work/"
cp "$here"/{main.ts,demo-api.ts,seed.ts,index.html} "$work/src/"
cd "$work"
export NG_CLI_ANALYTICS=false
npm ci --no-audit --no-fund
node -e '
  const fs = require("fs"), f = "angular.json", j = JSON.parse(fs.readFileSync(f));
  const o = j.projects["ufund-ui"].architect.build.options;
  delete o.server; delete o.prerender; delete o.ssr;
  delete j.projects["ufund-ui"].architect.build.configurations.production.budgets;
  fs.writeFileSync(f, JSON.stringify(j));
  const t = JSON.parse(fs.readFileSync("tsconfig.app.json", "utf8").replace(/^\s*\/\*.*\*\/\s*$/gm, ""));
  t.files = ["src/main.ts"];
  fs.writeFileSync("tsconfig.app.json", JSON.stringify(t));'
npx ng build --configuration production --base-href ./
rm -rf "$out" && mkdir -p "$out"
cp -r dist/ufund-ui/browser/. "$out/"
