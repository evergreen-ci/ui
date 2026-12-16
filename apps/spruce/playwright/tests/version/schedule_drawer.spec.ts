import { expect, test } from "../../fixtures";
import { validateToast } from "../../helpers";

test.describe("Restarting and scheduling mainline commits", () => {
  test("should be able to schedule inactive mainline commit tasks", async ({
    page,
  }) => {
    await page.goto("/version/spruce_e695f654c8b4b959d3e12e71696c3e318bcd4c33");

    const schedulePatchButton = page.getByRole("button", { name: "Schedule" });
    await expect(schedulePatchButton).toBeVisible();
    await expect(schedulePatchButton).toBeEnabled();
    await schedulePatchButton.click();

    const drawer = page.getByTestId("schedule-tasks-drawer");
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: /^Toggle .* tasks$/ }).click();
    const taskCheckbox = drawer.getByText("check_codegen");
    await taskCheckbox.click();

    const confirmButton = drawer.getByRole("button", { name: "Schedule" });
    await expect(confirmButton).toBeEnabled();
    await confirmButton.click();
    await validateToast(page, "success", "Successfully scheduled tasks!");
  });
});
