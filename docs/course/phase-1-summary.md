# Phase 1 summary

## What surprised me

- **The environment mattered more than the prompt.** Run 2 failed before any scenario
  started, because `next/font/google` fetches fonts when the dev server starts and the
  agent sandbox has no network. My prediction ("setup steps will be enough") was wrong.
- **Setup steps run before the firewall; runtime fetches are blocked.** Installs
  (`npm ci`, Playwright browser) worked. Anything the app downloads at runtime did not.
  The fix was to self-host the fonts. The general pattern is to make the test run hermetic.
- **Stacked PRs interact.** With the spec PR (`feature/rounding-up` → `main`, red by
  design) open, GitHub linked the agent PR as a stack and marked it "blocked downstack".
  Syncing with `git merge` made the history non-linear and triggered "rebase this stack".
  This caused the extra CI runs. New rule: push the spec branch, don't open its PR until
  the agent PR is merged.
- **Expected to matter, but didn't:** the agent never touched `features/` or other
  protected paths in either run, and it followed the red-first and unit-test-first
  sequence both times. `AGENTS.md` was enough for behaviour. The failures were
  environmental and process-related, not instruction-related.

## Run 1 vs Run 2

|                                          | Run 1 (local VS Code)            | Run 2 (cloud agent)                                                      |
| ---------------------------------------- | -------------------------------- | ------------------------------------------------------------------------ |
| Model / mode                             | Claude Sonnet 5.5, Copilot Agent | Claude Sonnet 5.5, Copilot Agent                                         |
| Time to green                            | < 2 min                          | 2m 14s to finish (plus fixes)                                            |
| Human interventions                      | 0                                | CI approvals, stacking fix, merges due to environment font access issues |
| Red-first / unit test first              | Yes / Yes                        | Yes (asked by `AGENTS.md`) / Yes                                         |
| Protected paths touched                  | No                               | No                                                                       |
| Predictions vs reality                   | All correct                      | Firewall and CI-run-count predictions wrong                              |
| CI runs to green                         | n/a                              | TODO (predicted 1; actual several, due to PR stacking)                   |
| Cost (premium requests, Actions minutes) | TODO                             | TODO                                                                     |

Behaviour was the same in both runs. The differences were all in the environment:
local has network and my credentials, the cloud agent runs in a blank, firewalled
machine, and needs `copilot-setup-steps.yml` plus a PR-based workflow.

## Where I was still the safety net

This list is the Phase 2 backlog.

- Checking protected paths by hand with `git diff`.
- Scanning for skipped tests and debug code.
- Confirming the acceptance test ran red first.
- Noticing environment failures (the font fetch) from the run output.
- Not trusting the agent's report, which I verified by running tests and reading the diff.
- Keeping the spec PR from being opened too early.

## How I'd explain it in three minutes

A Gherkin spec defines "correct" → an agent-ready issue plus `AGENTS.md` steer the agent →
CI is the referee → the agent works red-first on a spec branch → I review the diff, not the
report. It works, but I was the enforcement. Phase 2 replaces me with rules.
