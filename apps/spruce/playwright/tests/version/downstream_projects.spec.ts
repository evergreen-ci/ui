import { expect, test } from "../../fixtures";

const DOWNSTREAM_ROUTE =
  "/version/5f74d99ab2373627c047c5e5/downstream-projects";

test.describe("Downstream Projects Tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DOWNSTREAM_ROUTE);
  });

  test("shows number of failed patches in the Downstream tab label", async ({
    page,
  }) => {
    await expect(page.getByTestId("downstream-tab-badge")).toBeVisible();
    await expect(page.getByTestId("downstream-tab-badge")).toContainText("1");
  });

  test("starts with only the failed child patch expanded", async ({ page }) => {
    const projects = page.getByTestId("project-accordion");
    await expect(projects).toHaveCount(3);
    await expect(page.getByTestId("project-title")).toHaveCount(3);
    const visibleTables = page
      .getByTestId("downstream-tasks-table")
      .filter({ visible: true });
    await expect(visibleTables).toHaveCount(1);
    const collapsedProject = projects
      .getByRole("button", { expanded: false })
      .filter({ has: page.getByTestId("project-title") })
      .first();
    await collapsedProject.press("Enter");
    await expect(visibleTables).toHaveCount(2);
  });

  test("links to base commit", async ({ page }) => {
    await expect(
      page.getByTestId("downstream-base-commit").first(),
    ).toHaveAttribute(
      "href",
      /\/version\/evergreen_33016573166a36bd5f46b4111151899d5c4e95b1/,
    );
  });

  test("filters by task name but doesn't update URL", async ({ page }) => {
    await page
      .getByTestId("task-name-filter")
      .filter({ visible: true })
      .first()
      .click();
    const taskInput = page
      .getByTestId("task-name-filter-wrapper")
      .locator("input")
      .filter({ visible: true });
    await taskInput.focus();
    await taskInput.fill("generate-lint");
    await taskInput.press("Enter");
    await expect(page).not.toHaveURL(/generate-lint/);
    await expect(page.getByText("generate-lint")).toBeVisible();
  });

  test("does not push query params to the URL", async ({ page }) => {
    await expect(page).toHaveURL(new RegExp(DOWNSTREAM_ROUTE));
  });
});
