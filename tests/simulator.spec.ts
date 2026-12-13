import { expect, test } from "@playwright/test";

test("an answer survives reload and the first session locks after submission", async ({ page }) => {
  await page.goto("/?mock=mock-01&run=reload");
  const firstOption = page.getByRole("radio").first();
  await firstOption.check();
  await page.reload();
  await expect(firstOption).toBeChecked();
  await page.getByRole("button", { name: "Submit Session" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm submission" }).click();
  await expect(page.getByRole("heading", { name: "Session break" })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Resume Session 2 Now" }).click();
  await expect(page.getByText("Session 2", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous" })).toBeDisabled();
});


test("a saved retake is accessible from the study menu", async ({ page }) => {
  await page.goto("/?mock=mock-03&run=retake");
  await page.getByRole("radio").first().check();
  await page.goto("/");
  await page.getByRole("link", { name: "Resume", exact: true }).click();
  await expect(page.getByRole("radio").first()).toBeChecked();
});

test("an untimed chapter opens a worked solution", async ({ page }) => {
  await page.goto("/");
  await page.locator("summary").first().click();
  await page.getByRole("button", { name: "Untimed", exact: true }).first().click();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Submit answer" }).click();
  await expect(page.getByRole("heading", { name: "Performance report" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Step-by-step solution" })).toBeVisible();
});
