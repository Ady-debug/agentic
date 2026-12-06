# The inner and outer loop

A handout on how we work with AI coding agents: one scenario at a time, with the business behaviour deciding when the work is done.

## The idea in one minute

- **Outer loop (acceptance):** a human-approved Gherkin scenario is the finish line. It starts red and the agent works until it is green.
- **Inner loop (unit):** the agent builds the behaviour in small steps: failing unit test, minimal code, refactor.
- The agent does **not** stop when a unit test passes. It stops when the **acceptance test** passes and the quality gates are green.

| | Outer loop | Inner loop |
| --- | --- | --- |
| **Test type** | Acceptance (Gherkin, runs the real app in a browser) | Unit (Vitest, no browser) |
| **Answers** | "Does the system do what the business asked?" | "Does this piece of code work?" |
| **Speed** | Slow: run a few times per scenario | Fast: run many times per scenario |
| **Who owns it** | Humans approve scenarios | Agent writes unit tests |
| **Cycles per scenario** | One | As many as needed |

**Analogy:** the scenario is the driving test, and the unit tests are the practice lessons. The agent can take as many lessons as it needs, but it only finishes when it passes the test.

## The loops at a glance

```mermaid
flowchart TD
    A([Human approves scenario in features/]) --> B[Run acceptance test<br/>npm run test:acceptance]
    B --> C{Red for the<br/>right reason?}
    C -- "No: missing step or typo" --> Q1[/Stop and ask a human/]
    C -- "Yes: behaviour missing" --> D

    subgraph INNER ["Inner loop: unit TDD (fast)"]
        D[RED<br/>Write failing unit test] --> E[GREEN<br/>Minimal code to pass]
        E --> F[REFACTOR<br/>Tidy, tests stay green]
    end

    F --> G{Acceptance test<br/>green?}
    G -- "No: more behaviour needed" --> D
    G -- Yes --> H{All gates pass?<br/>unit, acceptance,<br/>lint, typecheck}
    H -- No --> D
    H -- Yes --> I[/Report: what changed,<br/>tests added, results/]
    I --> J([STOP: wait for human<br/>before next scenario])
```

## The outer loop, step by step

1. **A human approves the scenario.** Scenarios live in `features/*.feature` and are written in business language. The agent does not edit them.
2. **Run the acceptance test.** `npm run test:acceptance` generates the tests from the Gherkin and runs them.
3. **Check it is red for the right reason.** The test must fail because the *behaviour is missing*, not because of a missing step definition or a selector typo. The agent shows the failing output as evidence. If it is red for the wrong reason, the agent stops and asks.
4. **Run the inner loop** until the behaviour exists.
5. **Re-run the acceptance test.** If it is still red, go back to the inner loop for the next small piece.
6. **Run all four gates:** unit tests, acceptance tests, lint and type-check. If any fails, fix it before going on.
7. **Report and stop.** The agent summarises what changed, which tests were added and the results. It then waits. It does not start the next scenario until a human says so.

## The inner loop, step by step

Repeat these three steps in small cycles:

| Step | Name | What the agent does | Rule of thumb |
| --- | --- | --- | --- |
| 1 | **Red** | Write one unit test for the next small piece of behaviour and see it fail | If it passes straight away, the test is not testing anything new |
| 2 | **Green** | Write the *minimum* code to make it pass | No speculative features, options or abstractions |
| 3 | **Refactor** | Tidy the code with the tests staying green | Behaviour does not change |

Keep the tests on **behaviour, not internals**. Tests that assert on private functions or mocks break on every refactor and give little confidence.

## Worked example

**Scenario** (`features/repayment-planner.feature`):

```gherkin
Scenario: Repayment term for a debt with no interest
  Given I am on the debt summary screen
  When I enter a balance of £1200
  And I enter a monthly repayment amount of £100
  Then my repayment term is 12 months
```

| # | Loop | What happens | Result |
| --- | --- | --- | --- |
| 1 | Outer | Run the acceptance test | Red: the page has no result showing "12 months" |
| 2 | Inner | Unit test: a term calculation for £1200 at £100 a month expects 12 | Red |
| 3 | Inner | Simplest implementation that returns 12 for that input | Green |
| 4 | Inner | Tidy names and structure | Still green |
| 5 | Outer | Re-run the acceptance test | Still red: the calculation is not wired into the page |
| 6 | Inner | Wire the calculation to the form and the result | Page shows the term |
| 7 | Outer | Re-run the acceptance test | Green |
| 8 | Outer | Run unit, acceptance, lint and type-check | All green |
| 9 | Outer | Report, then wait for the human | Done with this scenario |

The inner loop ran more than once because the first unit-tested piece was not enough to turn the acceptance test green.

## Where the agent stops and asks

The agent leaves the loop to ask a human in these cases:

- The scenario is ambiguous or looks wrong.
- The acceptance test is red for the wrong reason (for example a missing step).
- A design decision is needed, such as where the logic should live.
- Something unrelated is broken.
- A test seems wrong. The agent never changes a test just to get green. It fixes the code or says the test is wrong.

```mermaid
flowchart LR
    L[Working in the loop] --> X1[Scenario ambiguous<br/>or looks wrong] --> S[Stop and ask]
    L --> X2[Red for the wrong reason] --> S
    L --> X3[Design decision needed] --> S
    L --> X4[Unrelated breakage<br/>or test seems wrong] --> S
    L --> X5[Acceptance green and<br/>all gates pass] --> R[Report, then wait]
```

## Guardrails

| Guardrail | Why it matters |
| --- | --- |
| One scenario at a time | Keeps changes small and reviewable |
| Agent does not edit `features/` (scenarios or steps) without asking | Humans own the behaviour and the step wording |
| Reuse existing steps; no near-duplicates or "v2" scenarios | Keeps the suite lean and tidy |
| Never change tests to get green | Stops the agent from moving the finish line |
| Edge cases go in unit tests | Keeps the slow acceptance suite small |
| No skipped tests or leftover debug code | The suite stays trustworthy |
| No new or updated dependencies without asking | A human decides what enters the codebase |

## Definition of done

A scenario is done only when all of these are true:

- [ ] The acceptance test for the scenario passes
- [ ] `npm run test:unit` passes
- [ ] `npm run test:acceptance` passes
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] No skipped tests or debug code
- [ ] The agent has reported what changed, tests added and results

## Common mistakes

| Mistake | What to do instead |
| --- | --- |
| Skipping the first red and writing code straight away | Run the acceptance test first and confirm it fails for the right reason |
| Stopping when the unit tests pass | Keep going until the acceptance test passes |
| Editing the scenario to make it pass | Stop and ask. The scenario is the spec |
| Adding every edge case as a scenario | Put edge cases in unit tests |
| Building more than the scenario needs | Write only what the current scenario needs |
| Starting the next scenario automatically | Report, then wait for a human |

## Quick reference

| Command | Purpose |
| --- | --- |
| `npm run test:acceptance` | Generate and run the acceptance tests (outer loop) |
| `npm run test:unit` | Run the unit tests (inner loop) |
| `npm run lint` | Lint |
| `npm run typecheck` | Type-check |

The rules the agent follows are in [AGENTS.md](../../AGENTS.md).
