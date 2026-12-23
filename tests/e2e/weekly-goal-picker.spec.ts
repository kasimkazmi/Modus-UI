import { expect, test } from "@playwright/test";

test("the weekly count and editable days stay in sync", async ({ page }, testInfo) => {
  await page.goto("/preview/weekly-goal-picker");
  const picker = page.getByRole("group", { name: "Weekly practice goal" });
  const count = picker.getByRole("status");
  const add = picker.getByRole("button", { name: "Add one day" });
  const remove = picker.getByRole("button", { name: "Remove one day" });
  const tuesday = picker.getByRole("button", { name: "Tuesday" });

  await expect(count).toHaveText("3 days a week");
  await add.press("Enter");
  await expect(count).toHaveText("4 days a week");
  await expect(tuesday).toHaveAttribute("aria-pressed", "true");

  await remove.press("Enter");
  await expect(count).toHaveText("3 days a week");
  await expect(picker.getByRole("button", { name: "Friday" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  if (testInfo.project.name === "mobile") await tuesday.tap();
  else await tuesday.press("Space");
  await expect(count).toHaveText("2 days a week");
  await expect(tuesday).toHaveAttribute("aria-pressed", "false");

  for (let index = 0; index < 6; index++) await add.press("Enter");
  await expect(count).toHaveText("7 days a week");
  await expect(add).toBeDisabled();
  await expect(add).toBeFocused();
  await expect(picker.locator('button[aria-pressed="true"]')).toHaveCount(7);

  for (let index = 0; index < 8; index++) await remove.press("Enter");
  await expect(count).toHaveText("0 days a week");
  await expect(remove).toBeDisabled();
  await expect(remove).toBeFocused();
  await expect(picker.locator('button[aria-pressed="true"]')).toHaveCount(0);
});

test("reduced motion keeps the latest count immediately visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/preview/weekly-goal-picker");
  const picker = page.getByRole("group", { name: "Weekly practice goal" });
  const add = picker.getByRole("button", { name: "Add one day" });
  await add.press("Enter");
  await expect(picker.getByRole("status")).toHaveText("4 days a week");
  await expect(picker.getByText("4", { exact: true })).toBeVisible();
  await expect(picker.getByText("3", { exact: true })).toHaveCount(0);
});
