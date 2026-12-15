import { Page, expect, test } from "../../fixtures";
import { validateToast } from "../../helpers";

const versionTasksPath =
  "/version/spruce_e695f654c8b4b959d3e12e71696c3e318bcd4c33/tasks";
const unscheduleVersionTasksPath = "/version/5e4ff3abe3c3317e352062e4/tasks";

const waitForTaskTable = async (page: Page) => {
  const table = page.getByTestId("tasks-table");
  await expect(table).toBeVisible();
  await expect(table).toHaveAttribute("data-loading", "false");
};

test.describe("Bulk operations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(versionTasksPath);
    await waitForTaskTable(page);
  });

  test.describe("Modify tasks button", () => {
    test("Modify tasks button is disabled with no count when no tasks are selected", async ({
      page,
    }) => {
      const modifyTasks = page.getByRole("button", { name: "Modify tasks" });
      await expect(modifyTasks).toBeVisible();
      await expect(modifyTasks).toBeDisabled();
      await expect(modifyTasks).toHaveText("Modify tasks");
    });

    test("Modify tasks button shows the number of selected tasks", async ({
      page,
    }) => {
      const modifyTasks = page.getByRole("button", { name: "Modify tasks" });
      const rowCheckboxes = page.getByTestId("select-row");

      await rowCheckboxes.nth(0).click();
      await expect(modifyTasks).toBeEnabled();
      await expect(modifyTasks).toHaveText("Modify tasks (1)");

      await rowCheckboxes.nth(1).click();
      await expect(modifyTasks).toHaveText("Modify tasks (2)");

      await rowCheckboxes.nth(1).click();
      await rowCheckboxes.nth(0).click();
      await expect(modifyTasks).toBeDisabled();
      await expect(modifyTasks).toHaveText("Modify tasks");
    });

    test("Select all counts every task matching the filter", async ({
      page,
    }) => {
      const modifyTasks = page.getByRole("button", { name: "Modify tasks" });

      const selectAll = page.getByTestId("select-all-rows");

      await selectAll.click();
      await expect(modifyTasks).toBeEnabled();
      await expect(modifyTasks).not.toHaveText("Modify tasks");
      await expect(modifyTasks).toHaveText("Modify tasks (8)");

      await selectAll.click();
      await expect(modifyTasks).toBeDisabled();
    });
  });

  test.describe("scheduling", () => {
    test("Scheduling selected tasks shows a toast and clears the selection", async ({
      page,
    }) => {
      const modifyTasks = page.getByRole("button", { name: "Modify tasks" });

      await page
        .getByTestId("select-row")
        .filter({
          has: page.getByRole("checkbox", {
            name: "Select task check_codegen",
          }),
        })
        .click();
      await expect(modifyTasks).toHaveText("Modify tasks (1)");

      await modifyTasks.click();
      await page
        .getByRole("menuitem", { name: "Schedule tasks", exact: true })
        .click();

      await validateToast(page, "success", "Scheduled 1 task");
      await expect(modifyTasks).toBeDisabled();
      await expect(modifyTasks).toHaveText("Modify tasks");
    });
  });
});

test.describe("unscheduling", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(unscheduleVersionTasksPath);
    await waitForTaskTable(page);
  });

  test("Unscheduling selected tasks shows a toast and clears the selection", async ({
    page,
  }) => {
    const modifyTasks = page.getByRole("button", { name: "Modify tasks" });

    await page
      .getByTestId("select-row")
      .filter({
        has: page.getByRole("checkbox", {
          name: "Select task test-annotation",
        }),
      })
      .click();
    await expect(modifyTasks).toHaveText("Modify tasks (1)");

    await modifyTasks.click();
    await page.getByRole("menuitem", { name: "Unschedule tasks" }).click();

    await expect(
      page.getByRole("checkbox", {
        name: "Abort tasks that have already started",
      }),
    ).toBeChecked();
    await page.getByTestId("popconfirm-confirm-button").click();

    await validateToast(page, "success", "Unscheduled and aborted 1 task");
    await expect(modifyTasks).toBeDisabled();
    await expect(modifyTasks).toHaveText("Modify tasks");
  });
});
