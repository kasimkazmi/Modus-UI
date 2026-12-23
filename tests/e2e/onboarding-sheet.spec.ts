import { expect, test } from "@playwright/test";

test("the onboarding sheet applies all three controls and returns to the dashboard", async ({
  page,
}, testInfo) => {
  await page.goto("/preview/onboarding-sheet");
  const start = page.getByRole("button", { name: "Start tour" });
  if (testInfo.project.name === "mobile") await start.tap();
  else await start.press("Enter");

  await expect(page.getByRole("dialog", { name: "Practice tour" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Plan your week" })).toBeFocused();
  const monday = page.getByRole("checkbox", { name: "Mon", exact: true });
  await expect(monday).toBeChecked();
  if (testInfo.project.name === "mobile") await monday.tap();
  else await monday.press("Space");
  await expect(monday).not.toBeChecked();
  await expect(page.getByText("2 days selected")).toBeVisible();

  const next = page.getByRole("button", { name: "Next", exact: true });
  await next.press("Enter");
  await expect(page.getByRole("heading", { name: "Explore your activity" })).toBeFocused();
  await expect(page.getByText("10 sessions in the last 7 days")).toBeVisible();
  await page.getByRole("button", { name: "14 days", exact: true }).click();
  await expect(page.getByText("20 sessions in the last 14 days")).toBeVisible();

  await page.getByRole("button", { name: "Back", exact: true }).press("Enter");
  await expect(monday).not.toBeChecked();
  await next.press("Enter");
  await expect(page.getByRole("button", { name: "14 days", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await next.press("Enter");

  await expect(page.getByRole("heading", { name: "Log a practice session" })).toBeFocused();
  const practice = page.getByRole("checkbox", { name: "Today’s practice" });
  await practice.press("Space");
  await expect(practice).toBeChecked();
  await page.getByRole("button", { name: "Finish tour" }).press("Enter");

  await expect(page.getByRole("heading", { name: "Practice journal" })).toBeVisible();
  await expect(page.getByText("2 practice days a week")).toBeVisible();
  await expect(page.getByText("14-day history · Session logged today")).toBeVisible();
  await expect(page.getByRole("button", { name: "Replay tour" })).toBeFocused();
});

test("the onboarding sheet traps tab focus and Escape dismisses without marking completion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/preview/onboarding-sheet");
  const start = page.getByRole("button", { name: "Start tour" });
  await start.press("Enter");
  await expect(page.getByRole("heading", { name: "Plan your week" })).toBeFocused();
  const next = page.getByRole("button", { name: "Next" });
  await next.focus();
  await page.keyboard.press("Tab");
  const close = page.getByRole("button", { name: "Close tour", exact: true });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(next).toBeFocused();
  await next.press("Enter");
  await expect(page.getByRole("heading", { name: "Explore your activity" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(start).toBeFocused();
  await start.press("Enter");
  await expect(page.getByRole("heading", { name: "Plan your week" })).toBeFocused();
});
