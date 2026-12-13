#!/usr/bin/env bash
# Opens the stacked pull requests. Run once after `gh auth login`, from anywhere in the repository.
# It never merges anything. Branches that already have a pull request are skipped.
set -euo pipefail
cd "$(dirname "$0")"
REPO="hossaintaufiq/CORVEXA"
gh auth status >/dev/null

base="main"
for entry in \
  01-foundation:corvexa-frontend-foundation \
  02-dashboard:corvexa-dashboard \
  03-fraud-alerts:corvexa-fraud-alerts \
  04-investigation-workspace:corvexa-investigation-workspace \
  05-graph-explorer:corvexa-graph-explorer \
  06-transactions-entities:corvexa-transactions-entities \
  07-risk-analytics:corvexa-risk-analytics \
  08-model-performance:corvexa-model-performance \
  09-case-management:corvexa-case-management \
  10-audit-settings:corvexa-audit-settings \
  11-frontend-polish:corvexa-frontend-polish \
  12-recruiter-readme:recruiter-readme
do
  doc="${entry%%:*}.md"
  branch="feat/${entry#*:}"
  case "$doc" in 12-*) branch="docs/${entry#*:}" ;; esac
  if [ -n "$(gh pr list --repo "$REPO" --head "$branch" --json number --jq '.[].number')" ]; then
    echo "exists: $branch"
  else
    title="$(head -1 "$doc" | sed 's/^# //')"
    body="$(tail -n +2 "$doc" | sed "s|](../screenshots/\([^)]*\))|](https://github.com/$REPO/blob/$branch/frontend/docs/screenshots/\1?raw=true)|g")"
    body="$body

Base branch: \`$base\`. These pull requests are stacked: merge them in order, lowest first, using merge commits."
    gh pr create --repo "$REPO" --base "$base" --head "$branch" --title "$title" --body "$body"
  fi
  base="$branch"
done
