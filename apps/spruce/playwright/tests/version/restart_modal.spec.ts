import { expect, test } from "../../fixtures";
import { clickCheckbox, closeDropdown } from "../../helpers";

const path = "/version/5ecedafb562343215a7ff297";

test.describe("version/restart_modal", () => {
  test("Keyboard users can open the restart modal and return to the restart button", async ({
    page,
  }) => {
    await page.goto(path);
    const restartButton = page.getByTestId("restart-version");
    await restartButton.press("Enter");
    const modal = page.getByTestId("version-restart-modal");
    await expect(modal).toBeVisible();
    await modal.getByRole("button", { name: "Cancel" }).press("Enter");
    await expect(modal).toBeHidden();
    await expect(restartButton).toBeFocused();
  });

  test("Keyboard focus returns to the restart menu button after Escape and selection", async ({
    page,
  }) => {
    await page.goto(path);
    const trigger = page.getByRole("button", { name: "More restart options" });
    const item = page.getByRole("menuitem", { name: "Restart failed tasks" });

    for (const key of ["Escape", "Enter"]) {
      await trigger.press("ArrowDown");
      await expect(item).toBeFocused();
      await page.keyboard.press(key);
      await expect(item).toBeHidden();
      await expect(trigger).toBeFocused();
    }
  });

  test("Clicking away from the restart menu keeps focus on the clicked control", async ({
    page,
  }) => {
    await page.goto(path);
    const restartButton = page.getByTestId("restart-version");
    await page.getByRole("button", { name: "More restart options" }).click();
    const item = page.getByRole("menuitem", { name: "Restart failed tasks" });
    await expect(item).toBeVisible();

    await restartButton.click();
    await expect(item).toBeHidden();
    await expect(restartButton).toBeFocused();
  });

  test.describe("Restarting a patch with Downstream Tasks", () => {
    test("keeps the downstream task list collapsed until its own trigger opens it", async ({
      page,
    }) => {
      await page.goto("/version/5f74d99ab2373627c047c5e5");
      await page.getByTestId("restart-version").click();
      const downstream = page.getByTestId("select-downstream");
      const trigger = downstream.getByTestId("accordion-trigger").first();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");

      const variant = downstream.getByTestId("variant-accordion").first();
      const variantTrigger = variant.getByTestId("accordion-trigger");
      const variantPanel = variant.getByTestId("accordion-collapse-container");
      await expect(variantTrigger).toHaveAttribute("aria-expanded", "false");
      await variantPanel.evaluate((panel) => panel.setAttribute("hidden", ""));
      await expect(variantPanel).toHaveJSProperty("offsetHeight", 0);

      await variantTrigger.click();
      await expect(variantTrigger).toHaveAttribute("aria-expanded", "true");
      await expect(variantPanel).not.toHaveJSProperty("offsetHeight", 0);
    });
  });

  test.describe("Restarting a patch", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      await expect(page.getByTestId("version-restart-modal")).toBeHidden();
      await page.getByTestId("restart-version").click();
      await expect(page.getByTestId("version-restart-modal")).toBeVisible();
    });

    test("Clicking the variant disclosure shows its tasks", async ({
      page,
    }) => {
      const modal = page.getByTestId("version-restart-modal");
      await modal.getByRole("button", { name: "Ubuntu 16.04 tasks" }).click();
      await expect(modal.getByText("dist", { exact: true })).toBeVisible();
    });

    test("Selecting all variant tasks does not expand the accordion", async ({
      page,
    }) => {
      const modal = page.getByTestId("version-restart-modal");
      const trigger = modal.getByRole("button", { name: "Ubuntu 16.04 tasks" });
      const taskStatusBadge = modal.getByTestId("task-status-badge");
      const selectUbuntuCheckbox = modal.getByRole("checkbox", {
        name: "Ubuntu 16.04",
      });

      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(taskStatusBadge).toContainText("0 of 1 Selected");
      await clickCheckbox(selectUbuntuCheckbox);
      await expect(taskStatusBadge).toContainText("1 of 1 Selected");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await clickCheckbox(selectUbuntuCheckbox);
      await expect(taskStatusBadge).toContainText("0 of 1 Selected");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    test("Clicking on a task should toggle its check box and select the task", async ({
      page,
    }) => {
      await page.getByRole("button", { name: "Ubuntu 16.04 tasks" }).click();
      const taskCheckbox = page
        .getByTestId("version-restart-modal")
        .getByRole("checkbox", { name: "dist" });
      await clickCheckbox(taskCheckbox);
      await expect(
        page
          .getByTestId("version-restart-modal")
          .getByTestId("task-status-badge"),
      ).toContainText("1 of 1 Selected");
    });

    test("Selecting on the task status filter should toggle the tasks that have matching statuses to it", async ({
      page,
    }) => {
      await page.getByTestId("task-status-filter").click();
      const options = page.getByTestId("tree-select-options");
      await expect(options).toBeVisible();

      const allCheckbox = options.getByRole("checkbox", { name: "All" });
      await clickCheckbox(allCheckbox);
      await closeDropdown(page);

      await expect(page.getByTestId("version-restart-modal")).toContainText(
        "Are you sure you want to restart the 1 selected tasks?",
      );
      await page.getByTestId("task-status-filter").click();
      await expect(options).toBeVisible();
      await clickCheckbox(allCheckbox);
      await closeDropdown(page);
    });

    test("Selecting on the base status filter should toggle the tasks that have matching statuses to it", async ({
      page,
    }) => {
      const modal = page.getByTestId("version-restart-modal");
      await modal.getByTestId("base-task-status-filter").click();
      const options = page.getByTestId("tree-select-options");
      await expect(options).toBeVisible();
      const succeededCheckbox = options.getByRole("checkbox", {
        name: "Succeeded",
      });
      await clickCheckbox(succeededCheckbox);
      await closeDropdown(page);

      await expect(modal.getByTestId("confirmation-message")).toContainText(
        "Are you sure you want to restart the 1 selected tasks?",
      );
      await modal.getByTestId("base-task-status-filter").click();
      await expect(options).toBeVisible();
      await clickCheckbox(succeededCheckbox);
      await closeDropdown(page);
    });

    test("Restarting a task should close the modal and display a success message if it occurs successfully.", async ({
      page,
    }) => {
      const modal = page.getByTestId("version-restart-modal");
      await modal.getByRole("button", { name: "Ubuntu 16.04 tasks" }).click();
      const taskCheckbox = page
        .getByTestId("version-restart-modal")
        .getByRole("checkbox", { name: "dist" });
      await clickCheckbox(taskCheckbox);
      await modal.getByRole("button", { name: "Restart" }).click();
      await expect(page.getByTestId("version-restart-modal")).toBeHidden();
      await expect(
        page
          .getByRole("region", { name: "Notifications" })
          .getByRole("listitem")
          .filter({ hasText: "Successfully restarted tasks!" }),
      ).toBeVisible();
    });
  });

  test.describe("Restarting mainline commits", () => {
    test("should be able to restart scheduled mainline commit tasks", async ({
      page,
    }) => {
      await page.goto(
        "/version/spruce_ab494436448fbb1d244833046ea6f6af1544e86d",
      );
      const restartButton = page.getByRole("button", {
        name: "Restart",
        exact: true,
      });
      await expect(restartButton).toBeEnabled();
      await restartButton.click();
      await expect(page.getByTestId("version-restart-modal")).toBeVisible();
      const modal = page.getByTestId("version-restart-modal");
      await modal.getByTestId("accordion-trigger").click();
      const taskCheckbox = modal.getByRole("checkbox", {
        name: "check_codegen",
      });
      await clickCheckbox(taskCheckbox);
      const confirmButton = modal.getByRole("button", { name: "Restart" });
      await expect(confirmButton).toHaveAttribute("aria-disabled", "false");
      await confirmButton.click();
      await expect(
        page
          .getByRole("region", { name: "Notifications" })
          .getByRole("listitem")
          .filter({ hasText: "Successfully restarted tasks!" }),
      ).toBeVisible();
    });
  });
});
