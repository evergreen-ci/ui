import { expect, test } from "../../fixtures";

const route = "/preferences/ui-settings";

test.describe("UI settings", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(route);
  });

  test("toggling background polling persists across reloads", async ({
    page,
  }) => {
    const toggle = page.getByLabel("Background polling");
    await expect(toggle).toBeChecked();
    await page.getByText("Background polling", { exact: true }).click();
    await expect(toggle).not.toBeChecked();

    await page.reload();
    await expect(toggle).not.toBeChecked();
    await page.getByText("Background polling", { exact: true }).click();
    await expect(toggle).toBeChecked();

    await page.reload();
    await expect(toggle).toBeChecked();
  });

  test("shows beta feature settings", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Beta Features" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Enable beta features to get an early look at upcoming UI changes.",
      ),
    ).toBeVisible();
  });
});
