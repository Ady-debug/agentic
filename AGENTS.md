# Agent Rules

## Project

Simple one page repayment calculator to calculate debt repayment term - built using Typescript, Tailwind and Next.js

## Commands

- Unit tests: npm run test:unit
- Acceptance tests: npm run test:acceptance
- Lint: npm run lint
- Type-check: npm run typecheck

## Working agreement

Work on ONE scenario from `features/*.feature` at a time:

1. Run the acceptance test and show it fails because the behaviour is missing (not a missing step or typo)
2. Inner loop: failing unit test → minimal code to pass → refactor
3. Stop when the acceptance test passes. Report what changed, tests added and results, then wait for me

## Rules

- Write only what the current scenario needs. No speculative features, options or abstractions
- Don't edit these without asking: `features/`, `playwright.config.ts`, `vitest.config.ts`, `eslint.config.mjs`, `.github/`, or dependencies and scripts in `package.json`
- Re-use existing steps. Never add near-duplicates or "v2" scenarios
- Never change tests or test/lint config to get green. Fix the code, or tell me the test is wrong
- Edge cases go in unit tests. Test behaviour, not internals

## Definition of Done

- Unit, acceptance, lint and type-check all pass
- No skipped tests or debug code

## Ask first when

- A scenario is ambiguous or looks wrong
- Acceptance tests are red for the wrong reason
- A design decision is needed
- Something unrelated is broken
