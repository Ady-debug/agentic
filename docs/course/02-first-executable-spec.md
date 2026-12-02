# Module 2: First executable specification

**Time:** 30-45 min | **Tracks:** A (Prepare), C (Validate) | **Brief:** sections 2 (steps 1-3), 3

## Why

This is where the idea becomes real. You write one behaviour in plain English, wire it to a browser test, and watch it fail **for the right reason**. That failing test is the finish line you'll hand to an agent in Module 4. No agent yet.

## Concepts (read, ~10 min)

**How the pieces fit**

```
features/repayment-planner.feature   <- you write (human-owned)
features/steps/*.steps.ts            <- you write (matches each line by text)
        |  npx bddgen
        v
.features-gen/*.spec.ts              <- generated, gitignored, rebuilt every run
        |  npx playwright test
        v
Playwright drives a real browser against the running app
```

The `.feature` file is the only source of truth. Never edit `.features-gen/`.

**Two different kinds of red** (brief section 2, steps 2-3)

| Red              | When it happens                       | What it means                                                           |
| ---------------- | ------------------------------------- | ----------------------------------------------------------------------- |
| **Missing step** | `bddgen` fails _before_ anything runs | A scenario line has no step definition. Cheap, instant, no app needed   |
| **Failing step** | Playwright runs and a step fails      | The behaviour isn't built yet. This is the one we want the agent to fix |

**"Red for the right reason."** The failure must say the _feature_ is missing ("can't find a field labelled Amount"), not that your tooling is broken (config error, server not starting, browser not installed, typo in a step). An agent given a red for the wrong reason will "fix" the wrong thing.

**Your step definitions are a contract.** The step `getByLabel("Amount")` says "the app must have an input labelled _Amount_". The human decides that contract; the agent must build to it, never change it to get green. Note that it uses accessible names (labels, roles) rather than CSS selectors. That's more robust and also pushes the app towards accessible markup.

**Farley's layers (brief section 2), a first look.** Scenario (Gherkin) → steps (domain language) → protocol driver (browser calls). Today your steps call Playwright directly, which is fine for one scenario. We'll introduce a separate driver layer once there's enough duplication to justify it.

## You do

### 1. Tidy up from Module 1 (5 min)

- Move your `features/` folder to the **repo root** (it's currently `src/features/`). We want specs outside application code so they can be protected separately later (Module 8).
- Change the `test` script to `"test": "vitest run"`. Plain `vitest` starts watch mode and never exits, which would hang any agent or CI job that calls it.
- Fix the date typo in your Module 1 learning log entry.

### 2. Install the tooling (5 min)

```bash
npm i -D @playwright/test playwright-bdd
npx playwright install chromium
```

Read the [playwright-bdd first-test guide](https://vitalets.github.io/playwright-bdd/#/getting-started/write-first-test) as you go. Use the current stable release (v9 at the time of writing); there is a v10 beta, so don't follow beta docs by accident.

### 3. Write the scenario (5 min)

Create `features/repayment-planner.feature` using the scenario from your notes. One scenario, declarative wording (describes _what_, not clicks).

### 4. Create `playwright.config.ts` (5 min)

Reference shape; check each line against the docs and make sure you can say what it does:

```ts
import { defineConfig } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

const testDir = defineBddConfig({
  features: "features/**/*.feature",
  steps: "features/steps/**/*.ts",
});

export default defineConfig({
  testDir,
  timeout: 10_000,
  use: { baseURL: "http://localhost:3000" },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
```

The short `timeout` makes "feature missing" fail in seconds instead of 30.

### 5. Stop the other tools tripping over generated files (5 min)

Generated `*.spec.ts` files will otherwise be picked up by Vitest and ESLint, and committed by accident.

- Add `.features-gen/`, `test-results/` and `playwright-report/` to `.gitignore`.
- Add `.features-gen/**` to the ESLint `globalIgnores` list.
- Create `vitest.config.ts` so unit tests only come from `src/`. Look up the `test.include` option.

Add npm scripts so nobody (human, agent or CI) has to remember the commands:

```json
"test:unit": "vitest run",
"test:acceptance": "bddgen && playwright test"
```

### 5b. First red: missing step (3 min)

Run `npm run test:acceptance` **before writing any steps**. Read the error. You should see `bddgen` complain about missing step definitions and print suggested code. Nothing ran in a browser, and the app wasn't touched.

### 6. Write the step definitions (10 min)

Create `features/steps/repayment-planner.steps.ts` from your notes. Use parameterised steps (`{int}`), not one hard-coded step per number. For the `Then` step, assert on the element with `role="status"` (this is part of the contract the app must honour). Think about what text to expect and how to match `£100.00`.

### 7. Second red: the right one (5 min)

Run `npm run test:acceptance` again. The default Next.js page has no calculator, so it should fail on the first `Amount` interaction. Check it against this table:

| You see                                           | Verdict              | Fix                                       |
| ------------------------------------------------- | -------------------- | ----------------------------------------- |
| Timeout finding a label/role (`Amount`, `status`) | ✅ Right reason      | Leave it red. Done                        |
| Browser executable not found                      | ❌ Tooling           | `npx playwright install chromium`         |
| Web server didn't start / port in use             | ❌ Tooling           | Stop other dev servers, check `webServer` |
| Missing step definitions                          | ❌ Typo in step text | Compare feature line to step string       |
| `Cannot find module` / TypeScript error           | ❌ Config            | Check paths in config                     |

### 8. Prepare track: list the business rules (5 min)

In the learning log, write 4-6 plain-English rules for the repayment planner (e.g. "Months must be at least 1", "Result shows two decimal places"). Mark each as _scenario_ (a business rule worth an acceptance test) or _unit test_ (edge case). This is the lean-suite rule from brief section 3 and feeds Module 3.

### 9. Commit

`module-02: first executable specification (red)`. Yes, commit it red. Your history now shows the failing test first.

## Check

- [x] `npm run test:unit` passes (and exits)
- [x] `npm run lint` passes with `.features-gen/` present
- [x] `npm run test:acceptance` fails with a timeout on the `Amount` label, not a tooling error
- [x] `git status` shows no generated files
- [x] You can explain the difference between the two reds without looking

## Reflect

- Who would write and approve scenarios in your team today? Product owner, BA, engineer? What would they need to be comfortable doing it?
- Which of your steps would be reused by the next scenario? Which wouldn't?
- **Jira mapping:** where would this scenario's acceptance criteria live in a Jira story, and where should the `.feature` file live? (Hint: the repo is the source of truth; the ticket should link to it, not duplicate it.)

## Experiments (pick at least one)

1. **Reword a step.** Change "I plan to repay" to "I plan to pay" in the feature only. Run it. Which red do you get and how fast?
2. **Delete the scenario** and run the suite. What do you see? This is the silent change from the brief; why does it matter for CODEOWNERS?
3. **Add a duplicate-meaning step** ("I want to repay £1200 over 12 months") and write a second step for it. Why can't tooling catch this, and what would prevent it?

## Log it

- Learning log entry for Module 2.
- Export candidates: `playwright.config.ts`, `vitest.config.ts`, the npm scripts. Note what's app-specific in each (probably just the port and paths).

## Next

Module 3: turn this into an **agent-ready issue** (template and acceptance criteria) and write a minimal `AGENTS.md`.
