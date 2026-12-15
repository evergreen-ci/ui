import { expect, test } from "../../fixtures";
import { clickCheckbox, validateToast } from "../../helpers";
import { save } from "./utils";

test.describe("service flags", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin-settings/service-flags");
  });

  test("can interact with and save service flags", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const allCheckboxes = page.locator('input[type="checkbox"]');
    const checkedCheckboxes = page.locator('input[type="checkbox"]:checked');
    const initialCheckedCount = await checkedCheckboxes.count();

    // Via checkboxes have no stable id, so pin the first unchecked one by position.
    const uncheckedIndex = await allCheckboxes.evaluateAll((inputs) =>
      inputs.findIndex((input) => !(input as HTMLInputElement).checked),
    );
    expect(uncheckedIndex).toBeGreaterThanOrEqual(0);
    const checkbox = allCheckboxes.nth(uncheckedIndex);

    await clickCheckbox(checkbox);

    // Verify checked count increased.
    await expect(checkedCheckboxes).toHaveCount(initialCheckedCount + 1);

    await expect(page.getByTestId("save-settings-button")).toBeEnabled();

    // Uncheck it again.
    await clickCheckbox(checkbox);
    await expect(checkedCheckboxes).toHaveCount(initialCheckedCount);
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    // Re-check and save.
    await clickCheckbox(checkbox);
    await save(page);
    await validateToast(page, "success", "Service flags saved successfully");
    await page.reload();

    await expect(checkbox).toBeChecked();
    await expect(checkedCheckboxes).toHaveCount(initialCheckedCount + 1);

    // Restore original state.
    await clickCheckbox(checkbox);
    await save(page);
    await validateToast(page, "success", "Service flags saved successfully");
  });
});
