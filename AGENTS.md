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
- Never edit protected paths (see below). If a scenario can't pass without editing one, stop and ask
- Don't add or update dependencies (`package.json`, `package-lock.json`) without asking
- Never change tests to get green. Fix the code, or tell me the test is wrong
- Edge cases go in unit tests. Test behaviour, not internals

## Protected paths

- Protected paths are those listed in .github/CODEOWNERS; if a change needs one, stop and ask. Don't change anything else; remember "one change at a time".

## Definition of Done

- Unit, acceptance, lint and type-check all pass
- No skipped tests or debug code

## Ask first when

- A scenario is ambiguous or looks wrong
- Acceptance tests are red for the wrong reason
- A design decision is needed
- Something unrelated is broken
