import { expect, test } from "vitest";
import repaymentTerm from "./repaymentTerm";

test("divides balance by monthly amount", () => {
  expect(repaymentTerm(1200, 100)).toBe(12);
});

test("rounds up to the next whole month", () => {
  expect(repaymentTerm(1000, 300)).toBe(4);
});
