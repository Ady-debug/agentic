import { expect, test } from "vitest";
import repaymentTerm from "./repaymentTerm";

test("divides balance by monthly amount", () => {
  expect(repaymentTerm(1200, 100)).toBe(12);
});
