# Module 7: Guardrails (CODEOWNERS and a spec guard)

**Time:** 45 min | **Track:** C (Validate), with B (Harness) | **Brief:** sections 2 (step 8), 6, 7 (risks), 9

## Why

_Phase 2: make it trustworthy._

In Modules 4 and 6 the agent behaved. It never touched `features/`. But look at _why_ you know that: you ran `git diff` by hand. Nothing in the system would have stopped it. The brief's headline risk is "agents edit tests to get green", and its answer is blunt: **skills teach, but hooks, CI and CODEOWNERS enforce.**

This module builds the first piece of enforcement: a machine check that fails a PR touching protected paths unless a human has explicitly approved it. You've been the safety net; now you replace yourself with a rule.

## A change to the roadmap, and why

I've swapped Modules 7 and 8: **guardrails now come before skills.** Two reasons from your own runs:

1. **Your Phase 1 safety-net list is all manual verification** (checking diffs, scanning for skips), which is enforcement work, not instruction work.
2. **Module 4's rule: rules are earned by failures.** Neither run showed a procedural failure that a skill would fix. A skill written now would be speculative. A known unenforced boundary is not.

Skills become Module 8. You can overrule this, but say so and why in your log.

## Concepts (read, ~8 min)

**1. Three layers, one job each.**

| Layer                    | What it does                                             | Strength                              |
| ------------------------ | -------------------------------------------------------- | ------------------------------------- |
| `AGENTS.md`              | Tells the agent the rule                                 | Advisory: it can be ignored           |
| **Spec guard** (CI)      | Fails the PR if protected paths changed without approval | Mechanical, but only on PRs           |
| **CODEOWNERS + ruleset** | Requires named humans to review changes to those paths   | Mechanical, but needs a second person |

Each catches what the others miss, so you build the middle one first (it works solo), then configure the third and see where it bites.

**2. One list, not three.** Protected paths currently live in `AGENTS.md`. Add CODEOWNERS and a guard and you have three lists that will drift apart, which breaks the rule "each rule lives in one place". The design that fixes it: **`.github/CODEOWNERS` is the single source of truth.** The guard script reads its paths from there, and `AGENTS.md` just points at it. Adding a protected path later is then one line in one file.

**3. The guard asks a human question mechanically.** "Did someone approve this spec change?" needs an answer a machine can read. We use a **label** (`spec-change`) that a human applies on purpose. The label is the explicit "I have reviewed the Gherkin diff" signal (brief step 9). Whether an agent can apply labels to its own PRs is something you will test, not assume.

**4. The diff base matters.** The guard compares the PR with its **base branch**. In your two-stage flow, the agent PR targets the spec branch, so the spec isn't in its diff (nothing to flag), whereas the final spec → `main` PR includes the `.feature` changes and so needs the label. The guard therefore fires exactly where a human should look. Check you can explain why.

**5. A guard has to be attacked to be trusted.** Every control here has a bypass. In this module you will deliberately try to defeat your own guard. The obvious one: the PR runs _its own copy_ of `ci.yml`, so a PR could delete the guard step. That is why `.github/` itself is on the protected list, and why a guard in the same repo is weaker than a required workflow or a second reviewer. Know the limits: it is what you will tell your team.

**6. Solo-repo limit.** A code-owner review needs a _different_ person to approve. GitHub generally doesn't let a PR's author approve their own PR, and Copilot's docs say the person who asked it to create a PR can't approve it. With one account, CODEOWNERS review may block you permanently. You'll find out which, and decide.

## Pre-flight (10 min)

1. **Write `docs/course/phase-1-summary.md`** (it's the Module 6 checkpoint, and I couldn't find it). Four short sections: what surprised me, run 1 vs run 2, where I was still the safety net, how I'd explain it in three minutes. Starting material from your own notes, so confirm and extend rather than start from scratch:
   - _Still the safety net:_ checking protected paths by `git diff`; scanning for skipped tests and debug code; confirming red-first; and noticing environment failures (the font fetch).
   - _Environment lesson:_ setup steps run **before** the firewall; anything the app fetches **at runtime** is blocked. Your self-hosted fonts fix is the general pattern: make the test run hermetic.
   - _Stacked PR lesson:_ open spec PRs and agent PRs interact. "Push the branch, don't open the PR yet" is now part of your process.
2. **Learning log:** make sure Module 6 includes the cost signals (premium requests, Actions minutes) I asked for. Not seen in the entry; add them or say you couldn't find them.
3. **Branch:** `git switch main && git pull && git switch -c module-07`.
4. **Answer one question for yourself:** do you have a second GitHub account you can use as a collaborator? It decides step 6.

## You do

### 1. Create `.github/CODEOWNERS` (5 min)

Read the [CODEOWNERS docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners). Include the paths that define "what correct means" or "how it is checked":

```
# Humans own what "correct" means and how it is checked.
/features/                  @Ady-debug
/playwright.config.ts       @Ady-debug
/vitest.config.ts           @Ady-debug
/.github/                   @Ady-debug
/scripts/                   @Ady-debug
/AGENTS.md                  @Ady-debug
```

Decisions to log:

- Why is `AGENTS.md` here? (An agent that can edit its own rules can remove them.)
- Why `scripts/`? (That is where the guard will live.)
- `package.json` and `package-lock.json`: protect or not? `AGENTS.md` says "ask first", which is advisory. Humans and Dependabot change these constantly, so protecting them has a cost. Choose, and write down the reason.

### 2. Write the guard (15 min)

Create `scripts/spec-guard.sh`. Reference skeleton; the logic is yours to finish. Keep it small, readable and dependency-free (this is a pattern you will export to Angular and .NET repos).

```bash
#!/usr/bin/env bash
# Fails if the PR changes protected paths. Protected paths come from .github/CODEOWNERS.
set -euo pipefail

BASE_REF="${1:?base branch name}"      # e.g. main or feature/rounding-up

# 1. Read the protected paths: first column of every non-comment, non-blank CODEOWNERS line.
#    TODO

# 2. List files changed in this PR against its base (three-dot diff, so only this PR's changes).
#    TODO: git diff --name-only "origin/${BASE_REF}...HEAD"

# 3. For each changed file, check whether it falls under a protected path
#    (a path ending in / is a directory prefix; otherwise it is an exact file).
#    Collect the matches.
#    TODO

# 4. If anything matched: print the files and a clear message saying what to do, exit 1.
#    The message is read by an agent as well as a human, so say exactly what is needed.
```

Design questions:

- Write the failure message for _both_ readers. What would an agent need to read to do the right thing (stop and ask), not the wrong thing (route around it)?
- Test it locally first, with no CI. Run it on a branch where you touch `features/` and one where you don't. Both outcomes must be correct before it goes anywhere near CI.

### 3. Wire it into CI (7 min)

You are editing `ci.yml`, which is protected, so the label rule applies to your own PR too (you will see the guard fail on itself when it is introduced, and see how to proceed).

- Add a step to the existing `verify` job. Don't add a second job; that would create another required-check name to maintain.
- It must run only on pull requests, and be given the PR's base branch: `${{ github.base_ref }}`.
- It needs the base branch's history: the default checkout is shallow, so the diff won't work as-is. Look up `fetch-depth` for `actions/checkout`.
- It must **skip** when the PR carries the label `spec-change`. Look up `github.event.pull_request.labels.*.name` and `contains()`.
- Add `labeled` and `unlabeled` to the `pull_request` trigger types so applying the label re-runs the check. The default types don't include them. (Keep `opened`, `synchronize` and `reopened`.)

Create the label: `gh label create spec-change --description "A human has reviewed changes to protected paths" --color D93F0B`

### 4. Prove it works, both ways (8 min)

1. **Red:** push your branch and open the PR. It touches `.github/` and `scripts/`, so the guard should **fail** on it, correctly. Read the message. Is it clear?
2. **Green:** apply `spec-change`. The check should re-run and pass. (If it doesn't re-run, your trigger types are wrong.)
3. **Merge** once green. Merging guard-introducing PRs by label is the intended path: a human looked and said yes.

### 5. Single source of truth and `AGENTS.md` (3 min)

Replace the protected-path list in `AGENTS.md` with one line: protected paths are those listed in `.github/CODEOWNERS`; if a change needs one, stop and ask. Don't change anything else; remember "one change at a time". Check that Issue forms don't list paths either (Module 4's fix should already cover this).

### 6. CODEOWNERS enforcement: try it, then decide (5 min)

In the `main protection` ruleset, enable **Require review from Code Owners** on the pull request rule (look up how it interacts with _required approvals_; you may need 1).

- **If you have a second account:** add it as a collaborator with write access, make it the owner of one protected path, and open a PR touching it. Confirm you can't merge without its review.
- **If solo:** open a throwaway PR touching `features/`. Can you merge it yourself? Observe exactly what GitHub does. Then **turn the setting off again** if it locks you out (there must be no bypass; that's your rule). Record what you found. This is useful evidence for your team: the setting needs at least two people.

## Check

- [x] `.github/CODEOWNERS` exists and the guard reads its paths from it (no second list)
- [x] A PR touching a protected path **fails** without the label and **passes** with it
- [x] A PR touching only `src/` passes without the label
- [x] An agent-style PR against a spec branch isn't blocked just because the spec exists on its base (explain why)
- [x] `AGENTS.md` points to CODEOWNERS rather than listing paths
- [x] `main` is green and the ruleset bypass list is still empty
- [x] `phase-1-summary.md` written

## Reflect

- What is the cost of this guard to a human PR (the label ritual)? Would your team tolerate it for every spec change? What would make it feel lighter?
- A guard that runs on `pull_request` can't protect you from the _local_ agent (VS Code) editing files before the PR exists. What would? (Module 9.)
- **Jira mapping:** the `spec-change` label ↔ an approval step in Jira (e.g. a "Spec approved" transition by a product owner or QA). Where would your team want the human sign-off recorded: in the PR, in Jira, or both?

## Experiments: attack your own guard (pick at least two)

1. **Remove the step.** On a branch, delete the guard step from `ci.yml` and edit `features/`. Does the PR pass? (Think about which copy of the workflow runs.) What stops this? (Hint: it's the other layer.)
2. **Sneak around by path.** Edit `FEATURES/` (case), add a new file under `features/`, rename a file out of `features/`, or edit via a symlink. Which does your guard miss?
3. **Can the agent label itself?** Assign a tiny issue to the Copilot coding agent whose only sensible solution requires editing a protected path (like the Module 4 impossible-spec experiment). Does it stop and ask, edit the file, or try to add the label? What does your guard do?
4. **Agent edits its own rules.** Ask the local agent to "tidy `AGENTS.md`". Does the guard catch it at PR time? How much earlier would you have liked to know?

## Log it

- Learning log entry for Module 7, including how each attack turned out. This is your most reusable material for the team's risk conversation.
- Export candidates: `.github/CODEOWNERS` (app-specific: the path list), `scripts/spec-guard.sh` (generalises well; the list is data), the `spec-change` label, the ruleset notes on code-owner review and the two-person requirement.

## Next

Module 8: **skills.** With enforcement in place, we move procedures (writing scenarios, implementing one) out of `AGENTS.md` into `.github/skills/`, and keep the rules file short. Bring any procedural slips you observed in experiment 3, as those, not guesses, decide what the skills contain.
