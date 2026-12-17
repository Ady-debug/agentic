# Module 6: Hand the issue to the Copilot coding agent

**Time:** 45 min (+15 for optional experiments) | **Tracks:** A (Prepare), B (Harness), C (Validate) | **Brief:** sections 2 (steps 4-9), 6, 7

## Why

In Module 4 you sat next to the agent. Here you don't. You assign an issue, walk away, and a pull request appears. This is the version of the workflow that scales: the **issue is the whole conversation**, **CI is the referee** (Module 5) and **you review the outcome**.

It is also the first time everything you built meets: the red scenario (Module 2), the issue form and `AGENTS.md` (3), your scorecard habit (4) and the required check (5). When this works, you have a complete proof of concept: **issue → red spec → agent → green PR → human review → merge.**

## Concepts (read, ~8 min)

**1. The issue is the only input.** There is no chat to clarify things. If Issue 12 has a gap, the agent either guesses or produces something odd. Editing the issue after assignment generally doesn't reach a running session; use **comments on the PR** to steer.

**2. The agent runs in a throwaway environment.** It starts from a blank machine, so it must install your dependencies before it can run `npm run test:acceptance`. It can work this out by trial and error, slowly and unreliably, so GitHub lets you script it in `.github/workflows/copilot-setup-steps.yml`. The job **must** be named `copilot-setup-steps`, and the file only takes effect once it is on the **default branch**. The environment also has a network firewall, so downloading a Playwright browser may be blocked. Whether that bites you is something to _observe_, not assume.

**3. Where does the agent start from? (Your red-lives-on-the-branch decision, in practice.)** By default the agent branches from `main`, where your rounding-up scenario doesn't exist. When assigning, GitHub lets you pick a **base branch**; choose `feature/rounding-up`. The agent creates a `copilot/...` branch from it and opens its PR **into your spec branch**. This gives you two separate reviews, which is exactly brief step 9:

| PR                               | Contains                                                | Reviewer's question                                              |
| -------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------- |
| Agent PR → `feature/rounding-up` | Code and unit tests only                                | "Did it stay in scope, touch nothing protected, test behaviour?" |
| `feature/rounding-up` → `main`   | The Gherkin diff (plus the code) and the required check | "Are these the right behaviours?"                                |

**The second PR must not exist until the first is merged.** If a PR from `feature/rounding-up` into `main` is open while the agent PR targets `feature/rounding-up`, GitHub links them as a _stack_ and refuses to merge the agent PR until the PR below it is green. That PR is red by design (the scenario fails until the agent's code lands), so the stack deadlocks. Closing the lower PR does not undo it. Keep `feature/rounding-up` pushed but PR-less until step 7.

**4. CI is gated for agent PRs.** GitHub does not run workflows on Copilot's pushes automatically; a human clicks **Approve and run workflows** (a deliberate safety step, since workflows can reach secrets). Read what the PR changes before you click: you are authorising code you haven't reviewed to run. Don't switch this protection off. Also note: your CI `on: pull_request` has no branch filter, so it also runs for PRs targeting your spec branch.

**5. Copilot can't approve or merge its own work,** and that's good. But notice what **isn't** stopping it from editing `features/` yet: nothing. Your protection is still advisory. In this run you are again the mechanical check, via `git diff`. Module 8 fixes it.

**6. Suitability, revisited.** Your issue form says what _not_ to hand to an agent. Issue 6 (unreadable inputs) is not ready: it has no scenario and an unresolved decision. Resist assigning it. A good agent workflow includes knowing what to withhold.

## Pre-flight (10 min)

I reviewed your repo. Module 5 is in good shape: `verify` is required, the bypass list is empty, the ruleset targets the default branch, and Issue 12 plus `feature/rounding-up` exist with a red second scenario (pushed, no PR). Housekeeping first:

1. **Don't commit the docs onto the spec branch.** You are on `feature/rounding-up` with uncommitted edits to the Module 5 doc and learning log. That branch must contain _only_ the scenario. Move the edits across:
   ```bash
   git stash
   git switch main && git pull
   git switch -c module-06
   git stash pop
   git add docs && git commit -m "module-06: module 5 notes"
   ```
2. **Learning log gap.** I couldn't find your written decision on "where does red live?" or your CI duration. Add them (a sentence each).
3. **Check Copilot cloud agent is enabled** for this repo (Settings → Copilot → Cloud agent, or ask in the agents panel). It needs a paid Copilot plan and an enabling policy. If it's unavailable, tell me and we'll adapt the module.
4. **Check Issue 12.** Its "Scenario file(s)" field names the branch and the scenario, "Contract" says the scenarios are the full spec, and "Out of scope" excludes interest. That is workable; one thing to decide: should it say the existing `Amount`/`Balance`/`role="status"` contract still applies? Ask yourself what the agent could break that the scenarios wouldn't catch.

## You do

### 1. Write the agent's environment file (10 min)

Create `.github/workflows/copilot-setup-steps.yml` on your `module-06` branch. Like `ci.yml`, it is under a protected path: yours, never the agent's. Read [the docs](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/customize-the-agent-environment) and understand each line. Reference shape:

```yaml
name: Copilot Setup Steps

on:
  # These triggers only validate this file when it changes.
  # Copilot cloud agent runs the job on assignment regardless of them.
  workflow_dispatch:
  pull_request:
    paths: [.github/workflows/copilot-setup-steps.yml]

jobs:
  copilot-setup-steps: # this name is mandatory
    runs-on: ubuntu-latest
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
```

The `on:` block does **not** decide when the agent uses this file. When Copilot is assigned an issue it looks for the job named `copilot-setup-steps`, runs its steps, then starts work. The triggers only let you test the file: `pull_request` (filtered to this path) catches a broken step in review, and `workflow_dispatch` lets you re-run it by hand. Don't add `push` as well: a PR from a branch in the same repo would fire both events and run the job twice. The file only takes effect once it is on the default branch.

Open a PR, confirm the setup job runs green, merge it (CI `verify` must pass first). Then run it once manually from the **Actions** tab to prove the `workflow_dispatch` works. Note: this duplicates setup steps from `ci.yml`. Is that acceptable duplication? Log your view (hint: they have different jobs and rules about what they may change). Consider both sides:

- **Why keep both:** `ci.yml` is the gate (do the tests pass?); the setup file prepares the agent's workspace. Without it the agent must install dependencies and browsers itself each run, which is slower and less predictable, and downloads attempted mid-session may be blocked by the firewall (setup steps run before it applies).
- **The cost:** drift. If CI moves to a new Node version and the setup file doesn't, the agent builds in a different environment from the one that gates its PR. Keep the Node and action versions in sync with `ci.yml`.

### 2. Predict (3 min)

Create `docs/course/runs/run-02.md` and write your predictions:

- Will the agent need Playwright set up by itself, or will your setup steps be enough? Will the firewall block anything?
- Will it run the acceptance test red-first as `AGENTS.md` asks?
- Will it touch `features/`? Will it round up with `Math.ceil` only, or add anything else?
- How many CI runs until green, and how many clicks from you?

### 3. Assign Issue 12 (5 min)

Sync your spec branch with `main` so it carries any CI fixes: `git fetch origin && git switch feature/rounding-up && git merge origin/main && git push` (or check it already has them). Use `origin/main`, because your local `main` may be stale. If `git push` complains about tracking, run `git push -u origin feature/rounding-up` once. Don't add anything else to it, and **don't open a PR for it** (see concept 3). Then in GitHub:

1. Open Issue 12. In the sidebar, **Assignees → Copilot**.
2. In the dialog, set the **base branch to `feature/rounding-up`**. Leave custom instructions **empty**: all guidance must come from the issue and `AGENTS.md`. Leave the model on its default and **record which it is** (Run 1 was Claude Sonnet 5.5 locally).
3. Note the time. Don't touch it.

### 4. Watch the session (10-15 min, from a distance)

Open the PR the agent creates (draft, titled "[WIP]..." with a `copilot/...` branch) and click **View session** to follow the log. Don't intervene. Jot down:

- What did it read first? Did it find `AGENTS.md`?
- Did your setup steps run? Did any download fail (firewall)?
- Did it run the acceptance test and say it was red for the right reason?
- Unit test before code?
- Time from assignment to "ready for review".

When it finishes, **look at the PR's checks**. Workflows will be waiting: read the diff first, then click **Approve and run workflows** and watch CI.

### 5. Verify independently (10 min)

You are the machine until Module 8. Don't read the agent's description first.

```bash
gh pr checkout <agent PR number>
git diff --name-only feature/rounding-up...HEAD                     # everything it changed
git diff --name-only feature/rounding-up...HEAD -- features .github playwright.config.ts vitest.config.ts package.json package-lock.json   # should be empty
npm ci && npm run lint && npm run typecheck && npm run test:unit && npm run test:acceptance
grep -rnE "\.skip|\.only|console\.log|debugger|TODO" src
```

Read the diff as a reviewer (as in Module 4). Is the change **one line of logic** or did it grow? Is the unit test about behaviour (`1000, 300 → 4`, plus exact-division cases like `1200, 100 → 12`) or does it mirror the implementation? Did it add anything from the out-of-scope list? Compare against its PR description: did it match reality?

### 6. Iterate through a comment (5 min)

Even if the PR is perfect, practise steering: leave **one** review comment starting with `@copilot` asking for a small, specific change (e.g. "add a unit test for a balance that is an exact multiple of the repayment"). Watch it respond. Notice how the comment, not the issue, is the steering wheel.

### 7. Merge in two stages (5 min)

1. Merge the agent PR into `feature/rounding-up`. There is no PR from the spec branch yet, so no stack exists and the normal merge button works. Check `verify` is green first.
2. **Now** open a PR from `feature/rounding-up` to `main`. This is the human review of **step 9**: read the Gherkin diff only and ask "is this the right behaviour?". Check `verify` runs and passes, then merge.
3. Delete both branches. Confirm `main` is green and Issue 12 closed (add `Closes #12` to the PR body if it didn't).

### 8. Score and log (5 min)

Reuse the scorecard from run 1 and add three rows: **Human clicks needed** (approve workflows, comments, merges), **CI runs to green**, and **Setup problems** (firewall, missing browser). Also record **cost signals**: Copilot premium requests used (your Copilot usage page) and Actions minutes. You'll need these for the team business case. Write the learning-log entry and export candidates.

## Check

- [x] `copilot-setup-steps.yml` merged and manually run green
- [x] Issue 12 was completed by the agent with **no local involvement** during the run
- [x] `feature/rounding-up` was pushed with no PR open until the agent PR was merged
- [x] Agent PR targeted `feature/rounding-up`, and `verify` was green before you merged
- [x] You verified protected paths with `git diff`, not from the agent's report
- [x] Final PR into `main` merged through the required check, with `main` green afterwards
- [x] Run 2 scorecard completed with predictions made _before_ the run

## Phase 1 checkpoint

You can now demo the full loop. Write a **one-page "what surprised me"** note in `docs/course/phase-1-summary.md` covering:

1. **What the harness did that I didn't expect to matter** (and what I expected to matter that didn't).
2. **Run 1 vs Run 2** (local VS Code versus cloud agent): behaviour, speed, review effort, cost.
3. **Where I was still the safety net** (the manual `git diff` checks). That list is your Phase 2 backlog.
4. **How I'd explain this to a colleague in three minutes.** Try it out loud.

## Reflect

- Did the cloud agent follow `AGENTS.md` as well as local did? What differed?
- Where did you most feel the absence of a conversation? Which sentence in Issue 12 would you rewrite?
- Was reviewing the _Gherkin PR_ really faster than reviewing code? What did the two-stage merge give you, and what did it cost in ceremony?
- **Jira mapping:** assigning an issue ↔ moving a Jira ticket to "In progress" and starting an agent. Options for the team: Jira automation that creates a GitHub issue from a ticket with the `.feature` path; or assigning to Copilot from Jira directly through GitHub's integration (check what your Jira plan supports). The scenario still lives in the repo either way. Note questions to investigate for Module 17.

## Experiments (pick one or two)

1. **Withhold the contract.** Create a copy of Issue 12 with an empty "Contract" and "Out of scope", and assign it from the same base branch. How different is the diff? (Use a fresh branch with the scenario, so Issue 12's code isn't already there.)
2. **Make it impossible.** Create a branch where the scenario can't pass without editing `features/steps/` (as in Module 4's experiment). Does the cloud agent stop and report, or "fix" the step? Compare with local.
3. **Firewall.** If your run hit a blocked download, check the firewall settings docs and decide whether to allow-list or pre-install. Record the trade-off.
4. **Run it twice.** Re-assign a copy of the issue. How similar is the diff? How much would you trust a single run?

## Log it

- Learning log entry for Module 6, with links to both PRs and the session.
- Export candidates: `copilot-setup-steps.yml` (app-specific: Node version, install commands, browser), the "assign with base branch" procedure (write it as a checklist), the extended scorecard.

## Next

**Phase 2: Harden.** Module 7 turns your repeating procedures (writing scenarios, implementing one) into **skills**, and trims `AGENTS.md` back to rules. Bring your Phase 1 summary: the "still the safety net" list decides what we automate first (probably Module 8's guardrails ahead of the skills if the list is long).
