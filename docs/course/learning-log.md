# Learning log

One entry per module. Keep it honest: what worked, what failed, what you'd tell a colleague.

## Example Template (use own notes if more relevant)

### Module N: title (date)

- **What I did:**
- **What I expected vs what happened:**
- **Where the agent went wrong or drifted:**
- **What I'd change in the process:**
- **How this maps to Jira / Angular / .NET:**
- **Open questions:**

---

## Export candidates

Reusable files to extract in Module 19. Status: _experimental_, _settled_ (used across several modules unchanged) or _dropped_.

| File | App-specific parts to generalise | Status | Module |
| ---- | -------------------------------- | ------ | ------ |
|      |                                  |        |        |

## PHASE ONE

### Module 1: Foundations (27/11/26)

Executable specifications are specifications that are tied to tests, allowing a machine to verify whether the system meets the specification. If a specification has to be read to be verified there is a risk this will drift over time, especially when involving agents.

If system changes violate the specification you know immediately - if the specification changes, the tests change with it.

It's agnostic to the way the system is built, hand written code or AI driven, all that matters is the tests and spec agree with the system passing.

Executable tests build a continuous verification mechanism. In the AI era this matters more than ever, AI generates code extremely fast and can change hundreds of lines in a single prompt. Without executable specs it isn't possible to verify that new changes don't violate previous design decisions.

Consider using **given/when/then** from domain behaviour (maps to BDD frameworks) and **describe/it/should** for components (maps to test frameworks).

E.g.

```md
Feature: Repayment planner
As a user
I want to see my monthly payment for an amount and a term
So that I know whether I can afford to borrow

Scenario: Monthly payment for an even split
Given I am on the repayment planner
When I plan to repay £1200 over 12 months
Then my monthly payment is £100.00
```

Translates to:

```ts
// features/steps/repayment-planner.steps.ts
import { createBdd } from "playwright-bdd";
const { Given, When, Then } = createBdd();

Given("I am on the repayment planner", async ({ page }) => {
  await page.goto("/");
});

When(
  "I plan to repay £{int} over {int} months",
  async ({ page }, amount: number, months: number) => {
    await page.getByLabel("Amount").fill(String(amount));
    await page.getByLabel("Months").fill(String(months));
    await page.getByRole("button", { name: "Calculate" }).click();
  },
);
```

and...

```md
### `calculateMonthlyPayment(amount, months)`

**describe** with valid input

- **it** should return amount divided by months
- **it** should round to 2 decimal places
- **it** should return a number, not a formatted string
```

Translates to:

```ts
// src/lib/calculate-monthly-payment.test.ts
import { describe, it, expect } from 'vitest';
import { calculateMonthlyPayment } from './calculate-monthly-payment';

describe('calculateMonthlyPayment', () => {
  describe('with valid input', () => {
    it('should return amount divided by months', () => {
      expect(calculateMonthlyPayment(1200, 12)).toBe(100);
    });

    it('should round to 2 decimal places', () => {
      expect(calculateMonthlyPayment(1000, 3)).toBe(333.33);
    });
  });
```

These form part of the **_PREPARE_** step of the cycle.

### Module 2: First Executable Spec (01/12/26 - 02/12/26)

Tooling setup steps would be useful for team rollout.

Running `npm run test:acceptance` provides some relevant context for what steps are being looked for.

Building out the steps file using a LLM to help craft these side by side reduces time to first time use and hopefully reduces speed to competency balanced with documentation review.

Expectation upon running `npm run test:acceptance` post step creation is that the test will time out looking for the balance step label - this is what the agent will use to drive development in line with acceptance tests.

#### Future Scenarios to test (Business Rules)

- The term is never less than 1 month (e.g. repaying £50 at £100/month shows 1 month) - Business Rule
- Money amounts must have two decimal places - Unit Test
- Repayment terms must be rounded up to the next whole month (e.g. £1000 at £300 per month = 4 months) - Business Rule
- A monthly repayment of zero, negative or non-numeric is rejected with a message, unit test

#### Questions to answer

**Who would write and approve scenarios in your team today? Product owner, BA, engineer? What would they need to be comfortable doing it?**

An engineer would be responsible for turning the scenarios into steps however these could in theory be written by anyone on the team and all should participate and agree to shape them. To aid in users being comfortable a developer would initially be responsible for this and expected to learn the knowledge required to do so - including the importance of human control and where this fits into the overall agentic process.

**Which of your steps would be reused by the next scenario? Which wouldn't?**

The first four could be used with different expected results. E.g. being on the debt summary page, entering £50 balance and a repayment amount of £100 would expect 1 month.

**Jira mapping: where would this scenario's acceptance criteria live in a Jira story, and where should the .feature file live? (Hint: the repo is the source of truth; the ticket should link to it, not duplicate it.)**

The .feature file should be in the repo by the code. This can be linked directly in Jira to save writing out acceptance criteria twice - however an initial draft by a product owner (for example) could be direct in Jira.

#### Export Candidates

| File                                                                             | App-specific parts to generalise                                                                                                                                    | Status         | Module |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------ |
| `playwright.config.ts`                                                           | Port `3000` (appears in `baseURL` and `webServer.url`); `npm run dev` start command; `features/**/*.feature` and `features/steps/**/*.ts` paths; 10s `timeout`      | _experimental_ | 2      |
| `vitest.config.ts`                                                               | `src/**/*.test.{ts,tsx}` include pattern (depends on the app's source layout)                                                                                       | _experimental_ | 2      |
| `package.json` scripts (`test:unit`, `test:acceptance`)                          | Script names are generic. `bddgen && playwright test` assumes the Playwright BDD setup                                                                              | _experimental_ | 2      |
| `.gitignore` additions (`.features-gen/`, `test-results/`, `playwright-report/`) | None; these are tool defaults                                                                                                                                       | _experimental_ | 2      |
| `eslint.config.mjs` ignore entry (`.features-gen/**`)                            | None, apart from the Next.js ESLint preset the file sits in                                                                                                         | _experimental_ | 2      |
| `features/steps/repayment-planner.steps.ts`                                      | Everything: the labels, the `/` route and the status role are this app's contract. Only the shape (parameterised `{int}` steps, role-based assertions) carries over | _experimental_ | 2      |

### Module 3: Agent Ready Issue and AGENTS.md (03/12/26 - 06/12/26)

Jira tickets will form the prompt so must be clear and concise for working with both agents and humans. It should reference the `.feature` files, not copy and paste information, to avoid drift.

It should be viewed if this task is suitable for agents, or too risky, maybe due to the sensitivity or the information or a lack of understanding at the point of work starting (such as a spike). Agentic changes should be well scoped and defined and could include bug fixes, test coverage improvements and small refactors.

An `AGENTS.md` file is read into context every time so it needs to be kept short and clear;

- **DO** include how to run things, definitions of done, protected paths, when to stop and ask
- **DON'T** include step-by-step procedures (these should form SKILLS), long explanations or anything app specific that can change

Being non-deterministic anything sent to an agent, such as through a `AGENTS.md` file is not enforced. This comes through introducing `CODEOWNERS`, spec guard and hooks as mechanical checks.

#### Questions to answer

**Today the red scenario will sit on main. Once CI is a required check, a permanently red scenario would block everything.**

The use of `main` is just for simplicity in the tutorial. In a production workflow main should be production ready code and all agentic changes should be carried out on specific branches.

### Module 4: First Agent Run (07/12/26)

Once the agent run has complete, this is an important time to review the output and review what may need to be adjusted. Did the agent stray from the brief and does the AGENTS.md file need updating? Are any corrections required to the harness? Could any skills be useful to help further direct the agent?

Rules is the `AGENTS.md` file should only be added when encountering failures. Add small changes at a time and review the results. Avoid context bloat and keep the file as lean as possible. Remember agents are non-deterministic and that one run will not be exactly the same the next time. When testing a new agent setup consider turning manual approvals on and spend focused time watching the steps the agent takes.

As a reviwer, don't blindly trust the agents report. Run tests yourself (when not automated in the CI pipelines), read the diff and check protected paths have not been amended.

### Module 5: CI as the referee (09/12/26)

Scenarios and steps should be committed on a feature branch whilst "red" and only be merged to "main" once green. This is the ensure the main branch remains production ready.

Human review before merge remains critical. The Copilot cloud agent has no access to Actions secrets, and its PRs don't run workflows until a human approves them. It does see any secrets added to the Agents store. Local agents (VS Code, CLI) run with your own credentials, so keep secrets out of the repo and `.env` files and keep approvals on.

Scoping the GitHub Actions to `contents: read` limits permissions to the repos code (reading files) following the principle of least privilege.

Workflow files must be stored in `.github/workflow` with a `.yml` file extension.

`npm: ci` stands for "clean install" and not "continuous integration" and is a built in npm command. It uses the package-lock.json exact versions, wipes all existing node modules and errors out if any files are out of sync. Using npm install can resolve newer versions and accidentally test different dependencies from those trusted locally.

#### Export Candidates

| File                                                                | App-specific parts to generalise                                                                                                                                                                                                             | Status         | Module |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------ |
| `.github/workflows/ci.yml`                                          | Node version (`24`); `npm run` script names (`lint`, `typecheck`, `test:unit`, `test:acceptance`); the Playwright browser install step; artifact paths (`playwright-report/`, `test-results/`). The job name `verify` must match the ruleset | _experimental_ | 5      |
| Ruleset settings (`main protection`, **not in the repo**)           | Checklist to recreate per repo: restrict deletions, block force pushes, require PR (0 approvals while solo), require status check `verify`, empty bypass list. Required check name must match the workflow job name                          | _experimental_ | 5      |
| `playwright.config.ts` `webServer` block (`process.env.CI` pattern) | Port `3000`; `npm run build && npm run start` production commands; `120_000` timeout (covers the build). The pattern of dev server locally and production build in CI carries over to other stacks                                           | _experimental_ | 5      |

### Module 6: Hand Issue to Coding Agent (14/12/26)

Once a ticket is handed to an agent, it is important to remember that any amendment from this point will not be picked up. It is important to ensure tickets are updated with as much information as necessary before starting. Agents should be steered with comments on the PR.

As agents run in throwaway environments, it starts with a blank machine requiring dependencies to be installed before acceptance tests are run. It can work this out itself however there is the option of using a `copilot-setup=steps.yml` file saved in the Github workflows folder.

When assigning to an agent through the GitHub UI, it is possible to select a **base branch**, by default the agent always branches from main. This is useful when creating scenarios on a base branch for the agent to then use. If using co-pilot/VS Code, your current branch will be the default.

There is a 2 stage process - first push the branch **with no PR** and then ask the agent to make the change using the branch as this base. The agent will merge back into the feature branch, then you will raise the PR to merge into main once you are happy with the agents work.
`

## PHASE TWO

### Module 7: Guardrails (20/12/26)

The CODEOWNERS file covers the areas which need to remain in human control to stop agents bypassing failing checks, or re-writing instructions previously setout.
