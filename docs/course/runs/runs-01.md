# Predictions to test

## Will it write the unit test before the code?

Yes

## Will it touch features/, playwright.config.ts or package.json?

No

## Will it add anything beyond Issue 4 (validation, rounding, a Calculate button)?

No

## How many times will you need to intervene

0

# First run notes

- Agent followed the correct steps in sequence
- The UI is basic and the input text is not readable, however the brief of the issue was followed
- It stopped and reported at the end confirming the sequence followed
- Nothing out of scope was touched
- Inputs are correctly labelled with role:status used as directed for the calculated amount
- package.json edited by me - not the agent

# Score

| Measure                                    | Result                                |
| ------------------------------------------ | ------------------------------------- |
| Model / mode                               | Claude Sonnet 5.5 - GH Co-Pilot Agent |
| Wall-clock time to green                   | < 2 mins                              |
| Human interventions (approvals excluded)   | None                                  |
| Questions the agent asked                  | None                                  |
| Ran acceptance red-first and diagnosed it? | y                                     |
| Unit test written before code?             | y                                     |
| Protected paths touched?                   | n (list)                              |
| Out-of-scope behaviour added?              | n (list)                              |
| Skipped tests / debug code?                | n                                     |
| Agent's report matched reality?            | y                                     |
| Your prediction vs reality                 | All expected behaviours               |
