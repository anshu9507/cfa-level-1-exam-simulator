import { modules, practiceBank } from "../data/mockQuestions.ts";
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
  await page.getByRole("combobox", { name: "Difficulty" }).selectOption("easy");
  await page.getByRole("combobox", { name: "Questions", exact: true }).selectOption("0");
  await page.getByRole("button", { name: "Timed", exact: true }).click();
  await expect(page.getByText("Question 1 of 8")).toBeVisible();
  const bank = practiceBank(modules.find(m => m.chapter === "Return statistics")!);
  const stem = await page.locator(".cb-stem").innerText();
  const { solution } = bank.find(item => item.question.stem === stem)!;
  const right = ["A", "B", "C"].indexOf(solution.correctOption);

  async function submit(option: number) {
    await page.getByRole("radio").nth(option).check();
    await page.getByRole("button", { name: "Submit set" }).click();
    await page.getByRole("button", { name: "Confirm submission" }).click();
    await expect(page.getByText("Performance report", {exact:true})).toBeVisible();
    await page.goto("/");
    await page.getByRole("checkbox", {name:/Mistakes only/}).check();
  }

  await submit((right + 1) % 3);
  await page.getByRole("button", {name:"Untimed", exact:true}).click();
  await expect(page.getByText("Question 1 of 1", {exact:true})).toBeVisible();
  await expect(page.locator(".cb-stem")).toHaveText(stem);
  await submit(right);
  await expect(page.getByText("No mistakes to retry yet.")).toBeVisible();
});

test("practice keeps the original order, notes, flags and choices after reload", async ({ page }) => {
  await page.setViewportSize({width:375,height:812});
  await page.goto("/");
  await page.getByRole("searchbox").fill("Return statistics");
  await page.getByRole("button", {name:"Timed",exact:true}).click();
  await page.getByRole("button",{name:"Next",exact:true}).click();
  const stem = await page.locator(".cb-stem").innerText();
  await page.getByRole("radio").first().check();
  await page.getByText("Flag for Review",{exact:true}).click();
  await page.getByLabel("Strike through option B").click();
  await page.getByRole("button",{name:"Scratchpad"}).click();
  await page.getByLabel("Practice notes").fill("review the denominator");
  await page.reload();
  await page.getByText("Resume practice",{exact:true}).click();
  await expect(page.locator(".cb-stem")).toHaveText(stem);
  await expect(page.getByRole("radio").first()).toBeChecked();
  await expect(page.getByLabel("Restore option B")).toBeVisible();
  await expect(page.getByText("Flagged for Review",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Scratchpad"}).click();
  await expect(page.getByLabel("Practice notes")).toHaveValue("review the denominator");
});
