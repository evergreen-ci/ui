import { expect, test } from "../../fixtures";
import { clickCheckbox, closeDropdown } from "../../helpers";

const path = "/version/5ecedafb562343215a7ff297";

test.describe("version/restart_drawer", () => {
  test("Keyboard users can open the restart drawer and return to the restart button", async ({
    page,
  }) => {
    await page.goto(path);
    const restartButton = page.getByTestId("restart-version");
    await restartButton.press("Enter");
    const drawer = page.getByTestId("version-restart-drawer");
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "Cancel" }).press("Enter");
    await expect(drawer).toBeHidden();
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
    test("Clicking on the Select Downstream Tasks should show the downstream projects", async ({
      page,
    }) => {
      await page.goto("/version/5f74d99ab2373627c047c5e5");
      await page.getByTestId("restart-version").click();
      const toggle = page
        .getByTestId("select-downstream")
        .getByRole("button")
        .first();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
    });

    test("Downstream task selections persist after collapsing and reopening the project", async ({
      page,
    }) => {
      await page.goto("/version/5f74d99ab2373627c047c5e5");
      await page.getByTestId("restart-version").click();
      const downstream = page.getByTestId("select-downstream");
      const toggle = downstream.getByRole("button").first();
      await toggle.click();
      const variantCheckbox = downstream
        .getByTestId("variant-checkbox-select-all")
        .first();
      await clickCheckbox(variantCheckbox);
      await expect(variantCheckbox).toBeChecked();

      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
      await expect(variantCheckbox).toBeChecked();
    });
  });

  test.describe("Restarting a patch", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      await expect(page.getByTestId("version-restart-drawer")).toBeHidden();
      await page.getByTestId("restart-version").click();
      await expect(page.getByTestId("version-restart-drawer")).toBeVisible();
    });

    test("Clicking on a variant should toggle an accordion dropdown of tasks", async ({
      page,
    }) => {
      await page
        .getByTestId("variant-accordion")
        .getByRole("button", { name: /^Toggle .* tasks$/ })
        .click();
      await expect(
        page.getByTestId("version-restart-drawer").getByText("dist"),
      ).toBeVisible();
    });

    test("Clicking on a variant checkbox should toggle its textbox and all the associated tasks", async ({
      page,
    }) => {
      const taskStatusBadge = page
        .getByTestId("version-restart-drawer")
        .getByTestId("task-status-badge");
      await page
        .getByTestId("variant-accordion")
        .getByRole("button", { name: /^Toggle .* tasks$/ })
        .click();
      await expect(taskStatusBadge).toContainText("0 of 1 Selected");
      const selectUbuntuCheckbox = page
        .getByTestId("version-restart-drawer")
        .getByRole("checkbox", { name: "Ubuntu 16.04" });
      await clickCheckbox(selectUbuntuCheckbox);
      await expect(taskStatusBadge).toContainText("1 of 1 Selected");
      await clickCheckbox(selectUbuntuCheckbox);
      await expect(taskStatusBadge).toContainText("0 of 1 Selected");
    });

    test("Clicking on a task should toggle its check box and select the task", async ({
      page,
    }) => {
      await page
        .getByTestId("variant-accordion")
        .getByRole("button", { name: /^Toggle .* tasks$/ })
        .click();
      const taskCheckbox = page
        .getByTestId("version-restart-drawer")
        .getByRole("checkbox", { name: "dist" });
      await clickCheckbox(taskCheckbox);
      await expect(
        page
          .getByTestId("version-restart-drawer")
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

      await expect(page.getByTestId("version-restart-drawer")).toContainText(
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
      const drawer = page.getByTestId("version-restart-drawer");
      await drawer.getByTestId("base-task-status-filter").click();
      const options = page.getByTestId("tree-select-options");
      await expect(options).toBeVisible();
      const succeededCheckbox = options.getByRole("checkbox", {
        name: "Succeeded",
      });
      await clickCheckbox(succeededCheckbox);
      await closeDropdown(page);

      await expect(drawer.getByTestId("confirmation-message")).toContainText(
        "Are you sure you want to restart the 1 selected tasks?",
      );
      await drawer.getByTestId("base-task-status-filter").click();
      await expect(options).toBeVisible();
      await clickCheckbox(succeededCheckbox);
      await closeDropdown(page);
    });

    test("Restarting a task should close the drawer and display a success message if it occurs successfully.", async ({
      page,
    }) => {
      const drawer = page.getByTestId("version-restart-drawer");
      await drawer
        .getByTestId("variant-accordion")
        .getByRole("button", { name: /^Toggle .* tasks$/ })
        .click();
      const taskCheckbox = page
        .getByTestId("version-restart-drawer")
        .getByRole("checkbox", { name: "dist" });
      await clickCheckbox(taskCheckbox);
      await drawer.getByRole("button", { name: "Restart" }).click();
      await expect(page.getByTestId("version-restart-drawer")).toBeHidden();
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
      await expect(page.getByTestId("version-restart-drawer")).toBeVisible();
      const drawer = page.getByTestId("version-restart-drawer");
      await drawer.getByRole("button", { name: /^Toggle .* tasks$/ }).click();
      const taskCheckbox = drawer.getByRole("checkbox", {
        name: "check_codegen",
      });
      await clickCheckbox(taskCheckbox);
      const confirmButton = drawer.getByRole("button", { name: "Restart" });
      await expect(confirmButton).toBeEnabled();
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
