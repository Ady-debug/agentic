#!/usr/bin/env bash
# Fails if the PR changes protected paths, which are set in .github/CODEOWNERS.
set -euo pipefail

BASE_REF="${1:?base branch name}"      # e.g. main or feature/rounding-up
CODEOWNERS=".github/CODEOWNERS"

# 1. Protected paths: first column of every non-comment, non-blank line.
lower() { tr '[:upper:]' '[:lower:]'; }  # compare case-insensitively: FEATURES/ aliases features/ on macOS/Windows checkouts

protected=$(awk '!/^[[:space:]]*#/ && NF { print $1 }' "$CODEOWNERS" | lower)

# 2. Files changed in this PR (three dots = only this PR's changes).
#    --no-renames lists both sides of a rename; quotePath=false stops git quoting non-ASCII names.
changed=$(git -c core.quotePath=false diff --name-only --no-renames "origin/${BASE_REF}...HEAD")

# 3. Collect changed files that fall under a protected path.
matches=""
while IFS= read -r file; do
  [ -z "$file" ] && continue
  lfile=$(printf '%s' "$file" | lower)
  while IFS= read -r path; do
    path="${path#/}"  # CODEOWNERS uses /features/, git prints features/...
    case "$path" in
      */) if [[ "$lfile" == "$path"* ]]; then matches+="$file"$'\n'; break; fi ;;  # directory prefix
      *)  if [[ "$lfile" == "$path" ]];  then matches+="$file"$'\n'; break; fi ;;  # exact file
    esac
  done <<< "$protected"
done <<< "$changed"

# 4. Fail with a message for both humans and agents.
if [ -n "$matches" ]; then
  echo "SPEC GUARD FAILED: this PR changes protected files:"
  printf '%s' "$matches" | sed 's/^/  - /'
  echo
  echo "These files define what 'correct' means or how it is checked."
  echo "If you are an AI agent: STOP. Do not edit, revert, or work around this check."
  echo "Tell the human what you wanted to change and why, and wait for their instructions."
  echo "If you are a human: review the diff, then add the 'spec-change' label to the PR."
  exit 1
fi

echo "Spec guard: no protected paths changed."