import { Page, expect, test } from "../../fixtures";
import { clickCheckbox } from "../../helpers";

const patch = { id: "5e4ff3abe3c3317e352062e4" };
const pathTasks = `/version/${patch.id}/tasks`;
const pathURLWithFilters = `${pathTasks}?page=0&sorts=STATUS%3AASC%3BBASE_STATUS%3ADESC&statuses=failed,success,running-umbrella,dispatched,started&taskName=test-thirdparty&variant=ubuntu`;
const defaultPath = `${pathTasks}?sorts=STATUS%3AASC%3BBASE_STATUS%3ADESC`;

const waitForTaskTable = async (page: Page) => {
  const table = page.getByTestId("tasks-table");
  await expect(table).toBeVisible();
  await expect(table).toHaveAttribute("data-loading", "false");
};

test.describe("Tasks filters", () => {
  test("Should clear any filters with the Clear All Filters button and reset the table to its default state", async ({
    page,
  }) => {
    await page.goto(pathURLWithFilters);
    await waitForTaskTable(page);
    await expect(
      page.getByTestId("tasks-table").getByTestId("via-table-row").first(),
    ).toBeVisible();

    await page.getByTestId("clear-all-filters").click();
    await expect(page).toHaveURL(`${defaultPath}`);

    await page.getByTestId("task-name-filter").click();
    await expect(
      page.getByTestId("task-name-filter-wrapper").locator("input"),
    ).toHaveValue("");

    await page.getByTestId("status-filter").click();
    const statusCheckboxes = page
      .getByTestId("status-filter-wrapper")
      .locator('input[type="checkbox"]');

    for (const checkbox of await statusCheckboxes.all()) {
      await expect(checkbox).not.toBeChecked();
    }

    await page.getByTestId("base-status-filter").click();
    const baseStatusCheckboxes = page
      .getByTestId("base-status-filter-wrapper")
      .locator('input[type="checkbox"]');

    for (const checkbox of await baseStatusCheckboxes.all()) {
      await expect(checkbox).not.toBeChecked();
    }

    await page.getByTestId("variant-filter").click();
    await expect(
      page.getByTestId("variant-filter-wrapper").locator("input"),
    ).toHaveValue("");
  });

  test.describe("Variant input field", () => {
    const variantInputValue = "lint";

    test("Updates url with input value and fetches tasks filtered by variant", async ({
      page,
    }) => {
      await page.goto(defaultPath);
      await waitForTaskTable(page);
      await page.getByTestId("variant-filter").click();

      const variantInput = page
        .getByTestId("variant-filter-wrapper")
        .locator("input");
      await variantInput.focus();
      await variantInput.fill(variantInputValue);
      await variantInput.press("Enter");
      await expect(page.getByTestId("variant-filter-wrapper")).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(variantInputValue));
      await waitForTaskTable(page);

      const topPagination = page.getByTestId("pagination").first();
      await expect(topPagination.getByText(/2 items/)).toBeVisible();

      await page.getByTestId("variant-filter").click();
      await variantInput.focus();
      await variantInput.clear();
      await variantInput.press("Enter");
      await expect(page.getByTestId("variant-filter-wrapper")).toHaveCount(0);
      await expect(page).not.toHaveURL(/variant=/);
      await waitForTaskTable(page);
      await expect(topPagination.getByText(/47 items/)).toBeVisible();
    });
  });

  test.describe("Task name input field", () => {
    const taskNameInputValue = "test-cloud";

    test("Updates url with input value and fetches tasks filtered by task name", async ({
      page,
    }) => {
      await page.goto(defaultPath);
      await waitForTaskTable(page);
      await page.getByTestId("task-name-filter").click();

      const taskNameInput = page
        .getByTestId("task-name-filter-wrapper")
        .locator("input");
      await taskNameInput.focus();
      await taskNameInput.fill(taskNameInputValue);
      await taskNameInput.press("Enter");
      await expect(page.getByTestId("task-name-filter-wrapper")).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(taskNameInputValue));
      await waitForTaskTable(page);

      const topPagination = page.getByTestId("pagination").first();
      await expect(topPagination.getByText(/1 item/)).toBeVisible();

      await page.getByTestId("task-name-filter").click();
      await taskNameInput.focus();
      await taskNameInput.clear();
      await taskNameInput.press("Enter");
      await expect(page.getByTestId("task-name-filter-wrapper")).toHaveCount(0);
      await expect(page).not.toHaveURL(/taskName=/);
      await waitForTaskTable(page);
      await expect(topPagination.getByText(/47 items/)).toBeVisible();
    });
  });

  test.describe("Tag filters", () => {
    for (const { kind, queryParam, tags } of [
      { kind: "task", queryParam: "taskTags", tags: ["lint", "test.*"] },
      { kind: "variant", queryParam: "variantTags", tags: ["ubuntu", "linux"] },
    ]) {
      test(`adds and removes ${kind} tags`, async ({ page }) => {
        await page.goto(`${defaultPath}&page=1&taskName=test&statuses=success`);
        await waitForTaskTable(page);
        await page.getByTestId(`${kind}-tag-filter`).click();

        const popover = page.getByTestId(`${kind}-tag-filter-wrapper`);
        const input = popover.getByRole("textbox");
        const chips = popover.getByTestId(`${kind}-tag-filter-chip`);
        await input.fill(tags[0]);
        await input.press("Enter");
        await expect(page).toHaveURL(new RegExp(`${queryParam}=${tags[0]}`));
        await expect(page).toHaveURL(/page=0/);

        await input.fill(tags[1]);
        await input.press("Enter");
        await expect(chips).toHaveText(tags);
        await expect(input).toHaveValue("");

        await chips
          .first()
          .getByRole("button", { name: `Remove ${tags[0]}`, exact: true })
          .click();
        await expect(chips).toHaveText([tags[1]]);

        await chips
          .getByRole("button", { name: `Remove ${tags[1]}`, exact: true })
          .click();
        await expect(chips).toHaveCount(0);
        await expect(page).not.toHaveURL(new RegExp(`${queryParam}=`));
        await expect(page).toHaveURL(/taskName=test/);
        await expect(page).toHaveURL(/statuses=success/);
        await expect(popover).toBeVisible();
      });
    }

    test("shows inherited task and variant tags and removes both with Clear All Filters", async ({
      page,
    }) => {
      await page.goto(
        `${defaultPath}&taskTags=lint,test&variantTags=ubuntu,linux`,
      );
      await waitForTaskTable(page);

      await page.getByTestId("task-tag-filter").click();
      await expect(page.getByTestId("task-tag-filter-chip")).toHaveText([
        "lint",
        "test",
      ]);
      await page.getByTestId("task-tag-filter").click();
      await page.getByTestId("variant-tag-filter").click();
      await expect(page.getByTestId("variant-tag-filter-chip")).toHaveText([
        "ubuntu",
        "linux",
      ]);

      await page.getByTestId("clear-all-filters").click();
      await expect(page).toHaveURL(defaultPath);
      await waitForTaskTable(page);
      await expect(
        page
          .getByTestId("pagination")
          .first()
          .getByText(/47 items/),
      ).toBeVisible();
    });

    test("filters tasks by a known task tag", async ({ page }) => {
      await page.goto(defaultPath);
      await waitForTaskTable(page);
      await page.getByTestId("task-tag-filter").click();

      const input = page.getByRole("textbox", { name: "Filter by Task Tag" });
      await input.fill("agent");
      await input.press("Enter");
      await expect(page).toHaveURL(/taskTags=agent/);
      await waitForTaskTable(page);
      await expect(page.getByTestId("pagination").first()).toContainText(
        /[1-9]\d* items?/,
      );
      await expect
        .poll(() => page.getByTestId("via-table-row").count())
        .toBeGreaterThan(0);
    });
  });

  test.describe("Task Statuses select", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(defaultPath);
      await waitForTaskTable(page);
      await page.getByTestId("status-filter").click();
      await expect(page.getByTestId("tree-select-options")).toBeVisible();
    });

    test("Clicking on a status filter filters the tasks to only those statuses", async ({
      page,
    }) => {
      const options = page.getByTestId("tree-select-options");
      const failedCheckbox = options
        .getByRole("checkbox", { name: "Failed" })
        .first();
      await clickCheckbox(failedCheckbox);
      await expect(page).toHaveURL(/statuses=failed/);
      await waitForTaskTable(page);

      const topPagination = page.getByTestId("pagination").first();
      await expect(topPagination.getByText(/2 items/)).toBeVisible();

      const succeededCheckbox = options.getByRole("checkbox", {
        name: "Succeeded",
      });
      await clickCheckbox(succeededCheckbox);
      await expect(page).toHaveURL(
        /statuses=failed-umbrella,failed,known-issue,success/,
      );
      await waitForTaskTable(page);
      await expect(topPagination.getByText(/43 items/)).toBeVisible();
    });

    test("Clicking on 'All' checkbox adds all the statuses and clicking again removes them", async ({
      page,
    }) => {
      const taskStatuses = [
        "All",
        "Failed",
        "Known Issue",
        "Succeeded",
        "Running",
        "Dispatched",
        "Blocked",
      ];
      const options = page.getByTestId("tree-select-options");
      const allCheckbox = options.getByRole("checkbox", { name: "All" });
      await clickCheckbox(allCheckbox);
      for (const label of taskStatuses) {
        const checkbox = options.getByRole("checkbox", { name: label }).first();
        await expect(checkbox).toBeChecked();
      }
      await expect(page).toHaveURL(/statuses=all/);
      await waitForTaskTable(page);

      await clickCheckbox(allCheckbox);
      for (const label of taskStatuses) {
        const checkbox = options.getByRole("checkbox", { name: label }).first();
        await expect(checkbox).not.toBeChecked();
      }
      await expect(page).not.toHaveURL(/statuses/);
    });
  });

  test.describe("Task Base Statuses select", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(defaultPath);
      await waitForTaskTable(page);
      await page.getByTestId("base-status-filter").click();
      await expect(
        page.getByTestId("base-status-filter-wrapper"),
      ).toBeVisible();
    });

    test("Clicking on a base status filter filters the tasks to only those base statuses", async ({
      page,
    }) => {
      const succeededCheckbox = page.getByRole("checkbox", {
        name: "Succeeded",
      });
      await clickCheckbox(succeededCheckbox);
      await expect(page).toHaveURL(/baseStatuses=success/);
      await waitForTaskTable(page);

      const topPagination = page.getByTestId("pagination").first();
      await expect(topPagination.getByText(/44 items/)).toBeVisible();

      await clickCheckbox(succeededCheckbox);
      await expect(page).not.toHaveURL(/baseStatuses/);
      await waitForTaskTable(page);
      await expect(topPagination.getByText(/47 items/)).toBeVisible();
    });

    test("Clicking on 'All' checkbox adds all the base statuses and clicking again removes them", async ({
      page,
    }) => {
      const taskStatuses = ["All", "Succeeded", "Running"];
      const options = page.getByTestId("base-status-filter-wrapper");
      const allCheckbox = options.getByRole("checkbox", { name: "All" });
      await clickCheckbox(allCheckbox);
      for (const label of taskStatuses) {
        await expect(
          options.getByRole("checkbox", { name: label }),
        ).toBeChecked();
      }
      await expect(page).toHaveURL(/baseStatuses=all/);
      await waitForTaskTable(page);

      await clickCheckbox(allCheckbox);
      for (const label of taskStatuses) {
        await expect(
          options.getByRole("checkbox", { name: label }),
        ).not.toBeChecked();
      }
      await expect(page).not.toHaveURL(/baseStatuses/);
    });
  });
});
