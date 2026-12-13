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
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Question 2 of 10" })).toBeVisible();
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(page.getByRole("radio").first()).toBeChecked();
  await page.getByRole("button", { name: "Submit set" }).click();
  await page.getByRole("button", { name: "Confirm submission" }).click();
  await expect(page.getByRole("heading", { name: "Performance report" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Step-by-step solution" })).toBeVisible();
});

test("an incorrect drill can be retried until solved", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("Return statistics");
  await page.getByLabel("Difficulty").selectOption("easy");
  await page.getByLabel("Questions", { exact: true }).selectOption("0");
  await page.getByRole("button", { name: "Timed", exact: true }).click();
  await expect(page.getByText("Question 1 of 8")).toBeVisible();
  for (const answer of ["A", "B", "C"]) {
    await page.getByRole("radio").nth(answer.charCodeAt(0) - 65).check();
    await page.getByRole("button", { name: "Submit set" }).click();
    await page.getByRole("button", { name: "Confirm submission" }).click();
    await expect(page.getByText("Performance report", {exact:true})).toBeVisible();
    await page.goto("/");
    const filter = page.getByRole("checkbox", {name:/Mistakes only/});
    await filter.check();
    if (await page.getByText("No mistakes to retry yet.").isVisible()) break;
    await page.getByRole("button", {name:"Untimed", exact:true}).click();
    await expect(page.getByText("Question 1 of 1", {exact:true})).toBeVisible();
  }
  await expect(page.getByText("No mistakes to retry yet.")).toBeVisible();
});
