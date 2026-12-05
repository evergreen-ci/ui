import { expect, test } from "../../fixtures";
import {
  mockGraphQLResponse,
  selectOption,
  validateToast,
} from "../../helpers";

test.describe("Waterfall menu settings", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/project/evergreen/waterfall");
  });

  test("toggles the omit inactive builds checkbox and persists the setting", async ({
    page,
  }) => {
    await page.getByTestId("waterfall-menu").click();
    const omitInactiveBuildsItem = page.getByRole("menuitem", {
      name: "Omit inactive builds: off",
    });
    await omitInactiveBuildsItem.click();

    await page.reload();
    await page.getByTestId("waterfall-menu").click();
    const selectedOmitInactiveBuildsItem = page.getByRole("menuitem", {
      name: "Omit inactive builds: on",
    });
    await expect(selectedOmitInactiveBuildsItem).toBeVisible();

    await selectedOmitInactiveBuildsItem.click();
  });

  test("omits inactive build variants when filter is applied and setting is enabled", async ({
    page,
  }) => {
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("Lint");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");
    await expect(page.getByTestId("build-variant-label")).toHaveCount(1);

    await page.getByTestId("waterfall-menu").click();

    const omitInactiveBuildsItem = page.getByRole("menuitem", {
      name: "Omit inactive builds: off",
    });
    await omitInactiveBuildsItem.click();
    await page.locator("body").click();

    await page.getByTestId("filter-chip").getByRole("button").click();
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("ubuntu1604");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");

    await expect(
      page
        .getByTestId("build-variant-label")
        .filter({ hasText: "Ubuntu 16.04" })
        .first(),
    ).toBeVisible();

    await page.getByTestId("waterfall-menu").click();
    await page
      .getByRole("menuitem", { name: "Omit inactive builds: on" })
      .click();
  });
});

test.describe("Waterfall subscription modal", () => {
  const route = "/project/spruce/waterfall";
  const modalTestId = "waterfall-notification-modal";
  const errorTextRegex = "Value should be a valid regex expression.";
  const successText = "Your subscription has been added";

  test.beforeEach(async ({ page }) => {
    await page.goto(route);
  });

  test("Displays success toast after submitting a valid form and request succeeds", async ({
    page,
  }) => {
    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("add-notification").click();
    await expect(page.getByTestId(modalTestId)).toBeVisible();

    await selectOption(page, "Event", "Any version finishes");
    await selectOption(page, "Notification Method", "JIRA issue");

    await page
      .getByTestId("jira-comment-input")
      .getByRole("textbox")
      .fill("EVG-2000");

    const saveButton = page.getByRole("button", { name: "Save" });
    await expect(saveButton).toBeEnabled();
    await saveButton.click();
    await validateToast(page, "success", successText);
  });

  test("Disables save button and displays an error message when populating form with invalid values", async ({
    page,
  }) => {
    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("add-notification").click();
    await expect(page.getByTestId(modalTestId)).toBeVisible();

    await selectOption(page, "Event", "Any build finishes");
    await selectOption(page, "Notification Method", "JIRA issue");
    await page.getByTestId("add-button").click();

    const saveButton = page.getByRole("button", { name: "Save" });
    await expect(saveButton).toBeDisabled();

    await page
      .getByTestId("jira-comment-input")
      .getByRole("textbox")
      .fill("EVG-2000");
    await page
      .getByTestId("regex-input")
      .getByRole("textbox")
      .fill("*.notValidRegex");
    await expect(page.getByText(errorTextRegex)).toBeVisible();
    await expect(saveButton).toBeDisabled();

    await page.getByTestId("regex-input").getByRole("textbox").clear();
    await page
      .getByTestId("regex-input")
      .getByRole("textbox")
      .fill("validRegex");
    await saveButton.click();
    await validateToast(page, "success", successText);
  });

  test("Displays error toast when save subscription request fails", async ({
    page,
  }) => {
    await mockGraphQLResponse(page, "SaveSubscriptionForUser", {
      errors: [
        {
          message: "error",
          path: ["SaveSubscriptionForUser"],
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        },
      ],
      data: null,
    });

    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("add-notification").click();
    await expect(page.getByTestId(modalTestId)).toBeVisible();

    await selectOption(page, "Event", "Any version finishes");
    await selectOption(page, "Notification Method", "JIRA issue");
    await page
      .getByTestId("jira-comment-input")
      .getByRole("textbox")
      .fill("EVG-2000");
    await page.getByRole("button", { name: "Save" }).click();
    await validateToast(page, "error", "Error adding your subscription");
  });

  test("Hides the modal after clicking the cancel button", async ({ page }) => {
    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("add-notification").click();
    await expect(page.getByTestId(modalTestId)).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByTestId(modalTestId)).toBeHidden();
  });

  test("Pulls initial values from cookies", async ({ page, context }) => {
    const type = "project";
    const triggerCookie = `${type}-notification-trigger`;
    await context.addCookies([
      {
        name: triggerCookie,
        value: "any-build-fails",
        domain: "localhost",
        path: "/",
      },
      {
        name: "subscription-method",
        value: "email",
        domain: "localhost",
        path: "/",
      },
    ]);

    await page.reload();
    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("add-notification").click();
    await expect(page.getByTestId(modalTestId)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Any build fails/ }),
    ).toBeVisible();
    await expect(
      page.getByTestId("notification-method-select").getByRole("button"),
    ).toContainText("Email");
  });
});
