import { expect, test } from "../../fixtures";

test.describe("Selecting Task Execution", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(
      "/task/logkeeper_ubuntu_test_edd78c1d581bf757a880777b00685321685a8e67_16_10_20_21_58_58/logs",
    );
    // Wait for page to finish loading.
    await expect(page.getByText("No logs found")).toBeVisible();
  });

  test("Should take user to the latest execution if no execution is specified", async ({
    page,
  }) => {
    await expect(page).toHaveURL(/execution=1/);
    await expect(
      page
        .getByTestId("execution-select")
        .getByRole("button", { name: "Execution 2 (latest)" }),
    ).toBeVisible();
    await expect(
      page.getByTestId("task-status-badge").getByText("Will Run"),
    ).toBeVisible();
  });

  test("Toggling a different execution should change the displayed execution", async ({
    page,
  }) => {
    await expect(page).toHaveURL(/execution=1/);
    await expect(
      page
        .getByTestId("execution-select")
        .getByRole("button", { name: "Execution 2 (latest)" }),
    ).toBeVisible();
    const executionSelect = page
      .getByTestId("execution-select")
      .getByRole("button");
    await expect(executionSelect).toBeEnabled();
    await executionSelect.click();
    await page.getByTestId("execution-0").click();
    await expect(
      page.getByTestId("task-status-badge").getByText("Succeeded"),
    ).toBeVisible();
    await expect(page).toHaveURL(/execution=0/);
  });
});
