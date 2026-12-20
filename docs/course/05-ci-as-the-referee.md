# Module 5: CI as the referee

**Time:** 30-45 min | **Tracks:** C (Validate), with A (Prepare) for the "where does red live?" decision | **Brief:** sections 2 (steps 7-8), 3, 7

## Why

Right now _you_ are the referee. In Module 4 you re-ran every command and read the diff because nothing else would. That does not scale to a team, and it does not work at all when the author is a cloud agent working while you are asleep.

This module moves the verification into GitHub: every pull request runs the same gates, and **main refuses anything red**. From here on, "the agent says it's done" stops mattering; "the check is green" is the only claim that counts.

## Concepts (read, ~8 min)

**1. Two different things: a check and a _required_ check.** A workflow that runs and fails is only a red badge; you can still merge. It becomes a referee only when a **ruleset** says "this check must pass before merge". Most teams stop at the first and wonder why red code still ships.

**2. Same commands everywhere.** The workflow calls the `npm run` scripts from `AGENTS.md`, nothing else. Whatever the agent runs locally is exactly what CI runs. If the two ever diverge, you get "works on my machine" for agents. This is also why the scripts matter for exporting to Angular or .NET later: only the script bodies change.

**3. Where does red live? (the open question from Module 3).** A scenario written before the code is red by design. If it lands on `main`, a required check would block everyone. Options:

| Option                       | How it works                                                                                                                                              | Verdict                                                                                                                                                       |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Spec branch**           | Scenarios and steps are committed on the feature branch (red). The agent works on that same branch. The PR only merges once green. `main` is always green | **Recommended.** Nothing hidden; the failing-test-first commit is in the history; matches the wording already in your issue form                              |
| B. `@wip` tag on `main`      | Red scenarios merge with a tag that CI excludes; the implementer removes the tag                                                                          | Rejected for now: scenarios on `main` that don't run are the silent kind of change the brief warns about, and removing the tag means editing a protected path |
| C. Separate "pending" folder | Move specs into `features/` when done                                                                                                                     | Rejected for now: moving files is itself a spec change, and it breaks "scenario files stay put"                                                               |

Write your own decision and reasoning in the learning log; you may disagree with me. The point is that it is a _decision_, not an accident. Option A has one cost: the coding agent normally branches from `main`. Module 6 deals with that.

**4. Pull requests from agents need a human to unlock CI.** GitHub's Copilot cloud agent does not run Actions workflows automatically on its own pushes. Someone clicks **Approve and run workflows** in the PR. This is a deliberate safety feature (workflows can access secrets), not a bug. Expect it in Module 6.

**5. Least privilege and speed.** Give the workflow only `contents: read`. Cancel superseded runs. Record how long it takes; a suite time budget is a Module 10 concern but you should start measuring now.

**6. The dev server trap.** Locally, Playwright starts `npm run dev`. In CI that compiles pages on the first request, which can blow your 10-second test timeout and give you a red that is not about the feature. CI should test a production build (`npm run build && npm run start`). It also tests what you'd actually ship.

## You do

### 0. Pre-flight (3 min)

- Make sure `main` is up to date and green locally (it is, I checked; confirm).
- Add the Module 4 observation to your log if it isn't there: _the agent's UI was unreadable (input text colour)_. The issue said "styling is the agent's call". Is that a gap in the contract, or something a pipeline check (accessibility/contrast) should catch? Park it; it comes back in Module 10.

### 1. Create the workflow (10 min)

`.github/workflows/ci.yml`. Note `.github/` is a protected path in your `AGENTS.md`: this is **your** file, an agent must never write it. Read the [workflow syntax docs](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) as you go, and be able to say what each line does.

Reference shape (finish and check it; confirm action versions are current, the ones below were latest when I checked):

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - name: Lint
        run: npm run lint
      - name: Type-check
        run: npm run typecheck
      - name: Unit tests
        run: npm run test:unit
      - name: Install browser
        run: npx playwright install --with-deps chromium
      - name: Acceptance tests
        run: npm run test:acceptance
      # on failure: upload playwright-report/ and test-results/ with actions/upload-artifact
```

Decisions:

- The job is called `verify`. **That name is what you'll require**, so don't rename it later without updating the ruleset.
- Add the failure-artifact step yourself (`if: failure()`; look up `actions/upload-artifact`). When CI is red for an agent PR you will want the Playwright trace.
- Why `npm ci` and not `npm install`?

### 2. Make CI test a production build (5 min)

In `playwright.config.ts` (also protected, so you edit it), use a production server when `CI` is set. For example:

```ts
webServer: {
  command: process.env.CI
    ? "npm run build && npm run start"
    : "npm run dev",
  url: "http://localhost:3000",
  reuseExistingServer: !process.env.CI,
  timeout: 120_000,
},
```

Why the longer `webServer.timeout`? (The build happens inside it.) Check locally you didn't break anything: `npm run test:acceptance`; and once with `CI=true npm run test:acceptance` to rehearse the CI path. Stop any dev server on port 3000 first.

### 3. First run on a PR (5 min)

```bash
git switch -c module-05-ci
git add .github/workflows/ci.yml playwright.config.ts
git commit -m "module-05: add CI workflow"
git push -u origin module-05-ci
```

Open a PR. Watch the **Checks** tab. Fix any problem (this is the "works locally, fails in CI" experience; note what caused it). Note the duration. **Don't merge yet.**

### 4. Make it required (7 min)

GitHub UI: **Settings → Rules → Rulesets → New ruleset → New branch ruleset**.

- Name: `main protection`; Enforcement: **Active**.
- Target branches: **Include default branch**.
- Tick: **Restrict deletions**, **Block force pushes**, **Require a pull request before merging** (required approvals: `0` while you're solo; you can't approve your own PR. Module 7 adds code owner review).
- Tick **Require status checks to pass** and add `verify`. A check only appears in the picker _after it has run once_, which is why step 3 comes first.
- Leave the **bypass list empty**. If you can bypass your own rule, you'll skip it the first time it's inconvenient, and so will your team.

Read the ruleset docs for what each option does, and refer back to them rather than trusting my labels, since the UI changes.

Then merge your CI PR (it's green and allowed). From now on `main` is protected.

### 5. Spec-first flow: your second scenario, red on a branch (10 min)

Practise Option A for real. Your future-rules list from Module 2 has "terms are rounded up to the next whole month". Use it:

1. `git switch main && git pull && git switch -c feature/rounding-up`
2. Add a **second scenario** to `features/repayment-planner.feature`: balance £1000, monthly repayment £300, term **4 months**. It should need **no new step definitions**, because you reuse the existing steps (that is the point of parameterised steps).
3. Run `npm run test:acceptance`. It must fail for the right reason: the result says `3.33...` months (or similar), not a missing step or timeout. If it is a missing step, you reworded something.
4. Commit and push the branch: `git push -u origin feature/rounding-up`. **Do not open a PR for it.** In Module 6 the agent's PR will target this branch, and GitHub links a PR into this branch with a PR from it into `main` as a _stack_. A stack must be green from the bottom up, but this branch is red by design, so the agent's PR could never be merged. Open the PR into `main` only at the end of Module 6.
5. Create an issue from the **Feature** form for this scenario, with `agent-ready`, and put the branch name in the "Scenario file(s)" field. Keep the branch and the issue: **Module 6 uses them.**

(Don't implement it. Don't run the agent. That's next module.)

With no PR there is no CI run, so the red result you saw locally in step 3 is your evidence that the spec fails for the right reason. To see CI refuse a red change, use Experiment 2 on a throwaway branch.

### 6. Decide and log (3 min)

In the learning log: your decision on where red lives, and the CI duration. Add the export candidates below.

## Check

- [x] CI is green on `main` and on a PR, and you read the logs of one run
- [x] `verify` is a **required** check and the ruleset has an empty bypass list
- [x] `feature/rounding-up` is pushed with **no PR open**, and the second scenario fails locally for the right reason (`3.33...` months)
- [x] You can explain why CI builds production code, and why `.github/` is yours not the agent's
- [x] "Where does red live?" has a written decision in your log

## Reflect

- Compare how it felt reviewing Module 4 (you re-ran everything) with a red X on a PR. What can you now stop doing by hand?
- What does CI **not** check yet? (Hint: it can't tell if the agent edited `features/`. Try to name two more gaps; they map to Modules 8, 10 and 11.)
- Is `verify` as one job right, or should lint/type/unit/acceptance be separate jobs? Think about failure feedback speed versus setup cost.
- **Jira mapping:** the required check is the equivalent of a Definition of Done that is _enforced_, not ticked by hand. What in your current Jira workflow is a manual tick that could become a required check? Also: how would a Jira ticket know the PR's check status? (Look at GitHub for Jira and smart commits later in Module 18.)

## Experiments (pick at least one)

1. **Break each gate on purpose,** one at a time on a throwaway branch: lint error, type error, failing unit test, failing scenario. Which step goes red, how fast, and is the message clear enough for an agent to act on?
2. **Try to merge red.** On a throwaway branch (not `feature/rounding-up`; see step 5), open a PR with a deliberately failing scenario. With your ruleset on, can you? What about with a bypass for yourself? Why does the ruleset matter more than the workflow?
3. **Time it.** Run it three times. What is the median? Which step dominates? (You'll set a budget for this in Module 10.)
4. **Skip the check by path.** Add `paths-ignore: ["docs/**"]` to the trigger and open a docs-only PR. What happens to a _required_ check that never runs? (Look it up, then decide whether to keep it.)

## Log it

- Learning log entry for Module 5.
- Export candidates: `.github/workflows/ci.yml` (app-specific: Node version, script names), the ruleset settings (write them down as a checklist: they are not in the repo, so they get lost), the CI `webServer` pattern in `playwright.config.ts`.

## Next

Module 6: hand **your rounding-up issue to the Copilot coding agent**, with its work landing on your red spec branch (which has no PR yet). You'll see what a PR from an agent looks like, unlock its CI, and confirm the whole loop (issue to green PR) works without you at the keyboard.
