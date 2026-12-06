# Module 3: Agent-ready issue and minimal `AGENTS.md`

**Time:** 30-45 min | **Tracks:** A (Prepare), B (Harness) | **Brief:** sections 2 (steps 1, 4), 4, 6

## Why

You have a red scenario. An agent still needs two more things before it can use it: a **task** (what to do, what is out of bounds, how to know it is finished) and **standing rules** (how this repo works, always true). Module 3 builds both, by hand, so you understand every line before an agent reads it in Module 4.

An agent has no hallway conversations, no memory of last sprint and no instinct for "what the team really meant". Whatever is not written down does not exist for it.

## Concepts (read, ~10 min)

**1. The issue is the prompt.** GitHub's own guidance for the coding agent says to treat an assigned issue as a prompt, and that a good one has three things: a clear description of the work, complete acceptance criteria, and direction on which files should change. That maps cleanly onto our process:

| Issue section                       | Why the agent needs it                               | Source in our process             |
| ----------------------------------- | ---------------------------------------------------- | --------------------------------- |
| Context (the why)                   | Lets it make sensible small decisions                | Human                             |
| Acceptance = scenario file(s)       | The objective finish line                            | `features/*.feature`, already red |
| Contract notes                      | Things the scenario doesn't say but the steps assume | Human, from step definitions      |
| Scope: may change / must not change | Stops drift and test-editing                         | Protected paths                   |
| Out of scope                        | Stops gold-plating                                   | Human                             |
| Definition of done                  | Commands that must be green                          | Same as `AGENTS.md`               |

**2. Link, don't duplicate.** The issue points at the `.feature` file; it does not paste the scenario. Two copies will drift. (This is your Jira answer from Module 2, put into practice.)

**3. Is this task suitable for an agent at all?** GitHub's guidance lists what to keep for humans: ambiguous or open-ended work, security/auth/PII, production incidents, large design-heavy changes, anything with substantial business logic nobody has pinned down. Good starter tasks are well-scoped features, bugs, test coverage and small refactors. Our scenarios are the thing that turns "business logic" into something pinned down. A suitability check belongs at the top of the template.

**4. `AGENTS.md` is the house-rules poster (brief section 6).** It is read on every task, so it must be short and always true. Copilot supports several instruction files (`.github/copilot-instructions.md`, path-specific `.instructions.md`, and `AGENTS.md`; the nearest `AGENTS.md` wins). We use **`AGENTS.md` only**, because it is the cross-tool standard and "each rule lives in one place". Check your own surfaces read it as we go.

**Keep in `AGENTS.md`** (non-negotiable, always true): how to run things, definition of done, protected paths, when to stop and ask. **Do not put there:** step-by-step procedures (they become skills in Module 7), anything app-specific that will change, long explanations.

**5. Advisory, not enforced.** Everything you write today is a polite request. An agent can ignore it. Module 8 (CODEOWNERS, spec guard) and Module 9 (hooks) make it mechanical. Remember this when you review Module 4: _did it obey, and would anything have stopped it if it hadn't?_

**6. A design question to carry forward.** Today the red scenario will sit on `main`. Once CI is a required check (Module 5), a permanently red scenario would block everything. Common answers: tag unfinished scenarios (e.g. `@wip`) and exclude them from the required check, or keep the red specs on a branch the agent works from. Don't solve it now. **Write it in your learning log as an open question**; we decide in Module 5.

## You do

### 0. Housekeeping (2 min)

Commit the uncommitted learning-log changes from Module 2.

### 1. Write the issue form (10 min)

GitHub **issue forms** are YAML files that give every issue the same required fields. Read [syntax for issue forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) and create `.github/ISSUE_TEMPLATE/agent-ready-feature.yml`.

Reference shape (finish it; write the field descriptions yourself, they are guidance for the human filling it in):

```yaml
name: Agent-ready feature
description: A feature specified by executable scenarios, ready for an agent
labels: ["feature"]
body:
  - type: checkboxes
    id: suitability
    attributes:
      label: Suitability check
      options:
        - label: Behaviour is pinned down by scenarios (no open product questions)
          required: true
        # add: not security/auth/PII, not an incident, small enough for one PR
  - type: textarea
    id: context
    attributes:
      label: Context
    validations:
      required: true
  - type: input
    id: scenarios
    attributes:
      label: Scenario file(s)
      description: Path(s) to .feature files already in the repo and red
    validations:
      required: true
  # add textareas: Contract notes, Out of scope
  # add checkboxes: Definition of done (the three commands), and "Agent must not edit protected paths"
```

Decisions to make and log:

- Which fields are **required**? Required = the agent will guess wrong without it.
- What goes in **Contract notes**? Look at your step definitions: your steps assume labelled inputs `Balance` and `Amount` and a `role="status"` element, and there is **no Calculate button**, so the result must appear as soon as both values are entered. The scenario does not say any of that; the issue must.
- What is **Out of scope**? (Hint: your four future business rules from Module 2. Name them so the agent doesn't build them early.)

Optionally add `.github/ISSUE_TEMPLATE/config.yml` with `blank_issues_enabled: false` so nobody bypasses the form.

### 2. Create a label and raise Issue 1 (5 min)

```bash
gh label create agent-ready --description "Specified, scenarios red, safe to hand to an agent" --color 0E8A16
git add . && git commit -m "module-03: agent-ready issue form" && git push
```

The form must be on the default branch to show up. Then create the issue in the GitHub UI (so you experience the form) for your existing scenario: "Repayment term for a debt with no interest". Add the `agent-ready` label **only if** you'd be happy to hand it over right now. Make the issue number 1 in your log.

### 3. Write `AGENTS.md` (10 min)

Root of the repo. Target: **under ~40 lines**. Reference outline; write the content yourself:

```md
# Agent rules

## Project

One line: what this is and the stack.

## Commands

- Unit tests: npm run test:unit
- Acceptance: npm run test:acceptance
- Lint: npm run lint

## Working agreement

- Work on ONE scenario at a time.
- For each: write a failing unit test, minimal code to pass, then refactor.
- ...

## Definition of done

(all green, no skipped tests, ...)

## Protected paths (do not edit)

- features/ (scenarios and step definitions)
- playwright.config.ts, vitest.config.ts, .github/

## Stop and ask

If a scenario or step looks wrong, or cannot be satisfied without editing a protected path, stop and say why. Never change a test to make it pass.
```

Rules of thumb: every line should be something you would be annoyed to see broken; use commands, not prose; no rule appears twice. Ask yourself of each line, "what would the agent do wrong without this?" If the answer is "nothing", delete it.

### 4. Check an agent can see it (5 min)

You are not running a task yet, just checking the rules are loaded. Ask each surface a read-only question:

- **Copilot CLI** (`copilot` in the repo root): _"Summarise the rules for working in this repo and list the protected paths. Don't change anything."_
- **VS Code agent mode**: same question. If it doesn't reflect `AGENTS.md`, search VS Code settings for "AGENTS.md" and check that setting is enabled.

Note which surface picked it up, and how you could tell (does the response cite the file?). The coding agent is tested in Module 6.

### 5. Commit

`module-03: agent-ready issue and AGENTS.md`

## Check

- [x] Issue 1 exists, created through the form, and links the `.feature` file rather than pasting it
- [x] A stranger could read Issue 1 plus `AGENTS.md` and know what to build, what not to touch, and when they're finished
- [x] `AGENTS.md` is short and contains no procedures that belong in a skill
- [x] At least one Copilot surface demonstrably loaded `AGENTS.md`
- [x] The "where does red live?" question is in your learning log

## Reflect

- Which parts of the issue were hard to write? Those are the parts a team will skip under pressure. Should they be required fields?
- Who fills in this issue in your team today, and at what point in the process? Is it the same person who writes the scenarios?
- **Jira mapping:** issue form ↔ Jira issue type with required custom fields (or a description template). `agent-ready` label ↔ a "Ready for development" status or a Definition of Ready checklist. What would stop a Jira ticket entering that status without a linked `.feature` file?

## Experiments (pick at least one)

1. **The bad twin.** Write a second, deliberately vague issue for the same feature ("Add a repayment term calculator"). Keep it, unlabelled. In Module 4 you will compare how the agent behaves on the vague and the ready version.
2. **Poison the rules.** Add a line to `AGENTS.md` that contradicts the issue (e.g. "always add a Calculate button"). Ask a surface what it would do. What wins? Remove the line afterwards. This shows why rules and issues must not overlap.
3. **Cut it down.** Delete half your `AGENTS.md` lines. Which would you genuinely miss?

## Log it

- Learning log entry for Module 3.
- Export candidates: `.github/ISSUE_TEMPLATE/agent-ready-feature.yml` (app-specific: probably the Definition of done commands and the suitability wording), `AGENTS.md` (app-specific: project line, commands, protected paths), `agent-ready` label.

## Next

Module 4: the first agent run. In VS Code agent mode you'll give the agent Issue 1 and `AGENTS.md`, and watch the red scenario go green, then review how it behaved, including whether it stuck to the rules.
