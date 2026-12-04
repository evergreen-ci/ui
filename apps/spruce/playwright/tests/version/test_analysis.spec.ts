import { expect, test } from "../../fixtures";

test.describe("Test Analysis", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/version/5e4ff3abe3c3317e352062e4/test-analysis");
  });

  test("should group together all matching failing tests in a version and present a stat", async ({
    page,
  }) => {
    await expect(
      page.getByText("1 test failed across more than one task"),
    ).toBeVisible();
    await expect(page.getByText("JustAFakeTestInALonelyWorld")).toBeVisible();
    await expect(
      page.getByText("JustAnotherFakeFailingTestInALonelyWorld"),
    ).toBeVisible();
  });

  test("clicking on a test should show the test details", async ({ page }) => {
    await page
      .getByRole("button", { name: /^JustAFakeTestInALonelyWorld/ })
      .click();
    await expect(
      page.getByTestId("failed-test-grouped-table").filter({ visible: true }),
    ).toBeVisible();
  });

  test("filtering by test name should only show matching tests", async ({
    page,
  }) => {
    await page
      .getByLabel("Search Test Failures")
      .fill("JustAFakeTestInALonelyWorld");
    await page.getByLabel("Search Test Failures").press("Enter");
    await expect(
      page.getByText("1 test failed across more than one task"),
    ).toBeVisible();
    await expect(page.getByText("JustAFakeTestInALonelyWorld")).toBeVisible();
    await expect(
      page.getByText("JustAnotherFakeFailingTestInALonelyWorld"),
    ).toBeHidden();
  });

  test("filtering by task status should only show matching tests", async ({
    page,
  }) => {
    const failureType = page.getByRole("combobox", { name: "Failure Type" });
    await failureType.click();
    await failureType.press("ArrowDown");
    await page
      .getByRole("option", { name: "Known Issue", exact: true })
      .click();

    await expect(
      page.getByText("0 tests failed across more than one task"),
    ).toBeVisible();
    await expect(page.getByText("JustAFakeTestInALonelyWorld")).toBeVisible();
    await expect(
      page.getByText("JustAnotherFakeFailingTestInALonelyWorld"),
    ).toBeHidden();
  });

  test("clearing the filters should reset the view", async ({ page }) => {
    await page
      .getByLabel("Search Test Failures")
      .fill("JustAFakeTestInALonelyWorld");
    await page.getByLabel("Search Test Failures").press("Enter");
    const failureType = page.getByRole("combobox", { name: "Failure Type" });
    await failureType.click();
    await failureType.press("ArrowDown");
    await page
      .getByRole("option", { name: "Known Issue", exact: true })
      .click();
    await page.keyboard.press("Escape");

    await expect(
      page.getByText("0 tests failed across more than one task"),
    ).toBeVisible();
    await expect(page.getByTestId("clear-filter-button")).toBeEnabled();
    await page.getByTestId("clear-filter-button").click();
    await expect(page.getByLabel("Search Test Failures")).toHaveValue("");
    await expect(
      page.getByText("1 test failed across more than one task"),
    ).toBeVisible();
  });
});
