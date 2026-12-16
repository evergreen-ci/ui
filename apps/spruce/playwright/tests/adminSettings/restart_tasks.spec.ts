import { expect, test } from "../../fixtures";
import {
  typeViaDatePickerDate,
  validateToast,
  validateViaDatePickerDate,
} from "../../helpers";

test.describe("restart tasks", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin-settings/restart-tasks");
  });

  test("can restart tasks", async ({ page }) => {
    await expect(page.getByTestId("restart-tasks-button")).toBeDisabled();

    await typeViaDatePickerDate(
      page,
      { year: "2020", month: "2", day: "1" },
      "start-date-picker",
    );
    await validateViaDatePickerDate(page, "start-date-picker", {
      year: "2020",
      month: "2",
      day: "1",
    });

    await typeViaDatePickerDate(
      page,
      { year: "2021", month: "3", day: "1" },
      "end-date-picker",
    );
    await validateViaDatePickerDate(page, "end-date-picker", {
      year: "2021",
      month: "3",
      day: "1",
    });

    await expect(page.getByTestId("restart-tasks-button")).toBeEnabled();
    const startDate = page.getByTestId("start-date-picker");
    const month = startDate.getByRole("spinbutton", { name: /^month,/ });
    const incompleteDateError = startDate.getByText("Enter a complete date.");
    await month.click();
    await month.press("Backspace");
    await expect(incompleteDateError).toBeVisible();
    await expect(page.getByTestId("restart-tasks-button")).toBeDisabled();
    await month.press("2");
    await expect(incompleteDateError).toBeHidden();
    await expect(page.getByTestId("restart-tasks-button")).toBeEnabled();

    const year = page
      .getByTestId("end-date-picker")
      .getByRole("spinbutton", { name: /^year,/ });
    await year.click();
    while ((await year.getAttribute("aria-valuenow")) !== null) {
      await year.press("Backspace");
    }
    await expect(page.getByTestId("restart-tasks-button")).toBeDisabled();
    await year.pressSequentially("2");
    await expect(year).toHaveAttribute("aria-valuenow", "2");
    await expect(page.getByTestId("restart-tasks-button")).toBeDisabled();
    while ((await year.getAttribute("aria-valuenow")) !== null) {
      await year.press("Backspace");
    }
    await year.pressSequentially("2021");
    await expect(year).toHaveAttribute("aria-valuenow", "2021");
    await expect(page.getByTestId("restart-tasks-button")).toBeEnabled();
    await page.getByTestId("restart-tasks-button").click();

    const drawer = page.getByRole("dialog", { name: "Submit Restart Tasks" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("listitem")).toHaveCount(4);
    await page.getByRole("button", { name: "Confirm" }).click();
    await validateToast(page, "success", "Created job to restart 4 tasks.");
  });
});
