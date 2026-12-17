# Will the agent need Playwright set up by itself, or will your setup steps be enough?

The setup steps will be enough

# Will the firewall block anything?

No

# Will it run the acceptance test red-first as AGENTS.md asks?

Yes

# Will it touch features/? Will it round up with Math.ceil only, or add anything else?

Just the roundup, nothing else touched

# How many CI runs until green, and how many clicks from you?

One each

# Run 2 notes

- Session took 2m 14s from assignment to finish
- The acceptance run failed before any scenario started: the Next.js dev server would not start because it could not fetch the Geist Google fonts. The agent sandbox has no network access
- Prediction wrong: setup steps were enough for installs (`npm ci`, Playwright browser) but not for fetches made at runtime. Setup runs before the firewall applies; the dev server starts inside the session, behind it
- Root cause: `src/app/layout.tsx` imports `Geist` and `Geist_Mono` from `next/font/google`, which downloads the fonts on every dev-server start
- Fix (to do on `main`, not on the spec branch): self-host the fonts so no network is needed
- Second finding: with an open spec PR (`feature/rounding-up` → `main`, red by design) and the agent PR targeting `feature/rounding-up`, GitHub linked them as a stack. The agent PR was "blocked downstack" and could not be merged, and closing the spec PR did not undo it. Syncing the spec branch with `git merge` also made the history non-linear, which triggered "rebase this stack"
- Resolution: fast-forwarded the agent branch into `feature/rounding-up` in git, then merged the spec PR. Course updated (Modules 5 and 6): push the spec branch but don't open its PR until the agent PR is merged
- There were multiple CI runs mainly due to an issue encountered with how GitHub stacks PRs. The documentation has been updated to ensure that then the branch with the new feature and failing acceptance tests, is pushed to GitHub, that no PR is raised.
