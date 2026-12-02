import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";

const { Given, When, Then } = createBdd();

Given("I am on the debt summary screen", async ({ page }) => {
  await page.goto("/");
});

When("I enter a balance of £{int}", async ({ page }, balance: number) => {
  await page.getByLabel("Balance", { exact: true }).fill(String(balance));
});

When(
  "I enter a monthly repayment amount of £{int}",
  async ({ page }, amount: number) => {
    await page.getByLabel("Amount", { exact: true }).fill(String(amount));
  },
);

Then("my repayment term is {int} months", async ({ page }, months: number) => {
  await expect(page.getByRole("status")).toHaveText(`${months} months`);
});
