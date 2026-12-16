import { expect, test } from "../../../fixtures";
import {
  clearViaDatePickerInput,
  typeViaDatePickerDate,
  validateToast,
  validateViaDatePickerDate,
} from "../../../helpers";
import { getProjectSettingsRoute, project } from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("Periodic Builds page", () => {
  const origin = getProjectSettingsRoute(project);

  test.beforeEach(async ({ page }) => {
    await page.goto(origin);
    await page.getByTestId("navitem-periodic-builds").click();
  });

  test("allows a user to schedule the next build on the current day", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(2025, 8, 16));
    await page.reload();
    await page.getByTestId("navitem-periodic-builds").click();
    await page.getByRole("button", { name: "Add periodic build" }).click();
    const minDateError = page
      .getByTestId("date-picker")
      .getByText("Date must be on or after");
    await validateViaDatePickerDate(page, "date-picker", {
      year: "2025",
      month: "9",
      day: "16",
    });
    await clearViaDatePickerInput(page);

    await typeViaDatePickerDate(page, { year: "2025", month: "1", day: "1" });
    await validateViaDatePickerDate(page, "date-picker", {
      year: "2025",
      month: "1",
      day: "1",
    });
    await expect(minDateError).toBeVisible();
    await clearViaDatePickerInput(page);

    await typeViaDatePickerDate(page, { year: "2025", month: "9", day: "20" });
    await validateViaDatePickerDate(page, "date-picker", {
      year: "2025",
      month: "9",
      day: "20",
    });
    await expect(minDateError).toHaveCount(0);
    await clearViaDatePickerInput(page);

    await typeViaDatePickerDate(page, { year: "2025", month: "9", day: "16" });
    await validateViaDatePickerDate(page, "date-picker", {
      year: "2025",
      month: "9",
      day: "16",
    });
    await expect(minDateError).toHaveCount(0);
  });

  test("tabs into the selected interval type", async ({ page }) => {
    await page.getByRole("button", { name: "Add periodic build" }).click();
    const cron = page.getByRole("radio", { name: "Cron" });
    const hours = page.getByRole("radio", { name: "Hours" });
    await cron.click();

    await page.keyboard.press("ArrowLeft");
    await expect(hours).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(cron).toBeFocused();
    await page.keyboard.press("Space");
    await expect(cron).toBeChecked();
    await expect(
      page.getByRole("textbox", { name: "Cron Expression" }),
    ).toBeVisible();
  });

  test("Disables save button when interval is NaN or below minimum and allows saving a number in range", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add periodic build" }).click();
    const intervalInput = page.getByTestId("interval-input");
    await intervalInput.fill("NaN");
    await page.getByTestId("config-file-input").fill("config.yml");
    await expectSaveButtonEnabled(page, false);
    await expect(page.getByText("Value should be a number.")).toBeVisible();
    await intervalInput.clear();
    await intervalInput.fill("0");
    await expectSaveButtonEnabled(page, false);
    await intervalInput.clear();
    await intervalInput.fill("12");
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
  });
});
