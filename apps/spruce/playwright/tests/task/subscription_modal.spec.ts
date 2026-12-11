import { Page, expect, test } from "../../fixtures";
import {
  mockGraphQLResponse,
  selectOption,
  validateToast,
} from "../../helpers";

const TASK_ROUTE =
  "/task/evergreen_ubuntu1604_test_model_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48/logs";
const MODAL_DATA_CY = "task-notification-modal";
const TOGGLE_BUTTON_DATA_CY = "notify-task";

test.describe("Task Subscription Modal", () => {
  const openSubscriptionModal = async (page: Page) => {
    await page.goto(TASK_ROUTE);
    await page.getByTestId(TOGGLE_BUTTON_DATA_CY).click();
  };

  const expectSaveButtonEnabled = async (page: Page, enabled = true) => {
    const saveButton = page.getByRole("button", { name: "Save" });
    if (enabled) {
      await expect(saveButton).toBeEnabled();
    } else {
      await expect(saveButton).toBeDisabled();
    }
  };

  test("Displays success toast after submitting a valid form and request succeeds", async ({
    page,
  }) => {
    await openSubscriptionModal(page);
    const modal = page.getByTestId(MODAL_DATA_CY);
    await expect(modal).toBeVisible();

    await selectOption(page, "Event", "This task finishes");
    await selectOption(page, "Notification Method", "JIRA issue");

    await page
      .getByTestId("jira-comment-input")
      .getByRole("textbox")
      .fill("EVG-2000");
    await page.getByRole("button", { name: "Save" }).click();
    await validateToast(page, "success", "Your subscription has been added");
  });

  test.describe("Disables save button and displays an error message when populating form with invalid values", () => {
    test.beforeEach(async ({ page }) => {
      await openSubscriptionModal(page);
      await expect(page.getByTestId(MODAL_DATA_CY)).toBeVisible();
    });

    test("has an invalid percentage", async ({ page }) => {
      await selectOption(page, "Event", "changes by some percentage");
      await selectOption(page, "Notification Method", "JIRA issue");
      await page
        .getByTestId("percent-change-input")
        .getByRole("textbox")
        .clear();
      await page
        .getByTestId("percent-change-input")
        .getByRole("textbox")
        .fill("-100");
      await page
        .getByTestId("jira-comment-input")
        .getByRole("textbox")
        .fill("EVG-2000");
      await expect(page.getByText("Value should be >= 0")).toBeVisible();
      await expectSaveButtonEnabled(page, false);
      await page
        .getByTestId("percent-change-input")
        .getByRole("textbox")
        .clear();
      await page
        .getByTestId("percent-change-input")
        .getByRole("textbox")
        .fill("100");
      await expectSaveButtonEnabled(page, true);
      await page.getByTestId("jira-comment-input").getByRole("textbox").clear();
    });

    test("has an invalid duration value", async ({ page }) => {
      await selectOption(page, "Event", "exceeds some duration");
      await selectOption(page, "Notification Method", "JIRA issue");
      await page
        .getByTestId("duration-secs-input")
        .getByRole("textbox")
        .clear();
      await page
        .getByTestId("duration-secs-input")
        .getByRole("textbox")
        .fill("-100");
      await page
        .getByTestId("jira-comment-input")
        .getByRole("textbox")
        .fill("EVG-2000");
      await expect(page.getByText("Value should be >= 0")).toBeVisible();
      await expectSaveButtonEnabled(page, false);
      await page
        .getByTestId("duration-secs-input")
        .getByRole("textbox")
        .clear();
      await page
        .getByTestId("duration-secs-input")
        .getByRole("textbox")
        .fill("100");
      await expectSaveButtonEnabled(page, true);
      await page.getByTestId("jira-comment-input").getByRole("textbox").clear();
    });

    test("has an invalid jira ticket", async ({ page }) => {
      await selectOption(page, "Notification Method", "JIRA issue");
      await page
        .getByTestId("jira-comment-input")
        .getByRole("textbox")
        .fill("E");
      await expectSaveButtonEnabled(page, false);
      await page
        .getByTestId("jira-comment-input")
        .getByRole("textbox")
        .fill("EVG-100");
      await expectSaveButtonEnabled(page, true);
      await page.getByTestId("jira-comment-input").getByRole("textbox").clear();
    });

    test("has an invalid email", async ({ page }) => {
      await selectOption(page, "Notification Method", "Email");
      await page.getByTestId("email-input").getByRole("textbox").clear();
      await page.getByTestId("email-input").getByRole("textbox").fill("arst");
      await expectSaveButtonEnabled(page, false);
      await page
        .getByTestId("email-input")
        .getByRole("textbox")
        .fill("rat@rast.com");
      await expectSaveButtonEnabled(page, true);
    });

    test("has an invalid slack username", async ({ page }) => {
      await selectOption(page, "Notification Method", "Slack message");
      await page.getByTestId("slack-input").getByRole("textbox").clear();
      await page.getByTestId("slack-input").getByRole("textbox").fill("sa rt");
      await expectSaveButtonEnabled(page, false);
      await page.getByTestId("slack-input").getByRole("textbox").clear();
      await page.getByTestId("slack-input").getByRole("textbox").fill("@sart");
      await expectSaveButtonEnabled(page, true);
    });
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

    await openSubscriptionModal(page);
    await expect(page.getByTestId(MODAL_DATA_CY)).toBeVisible();
    await selectOption(page, "Event", "This task finishes");
    await selectOption(page, "Notification Method", "JIRA issue");
    await page
      .getByTestId("jira-comment-input")
      .getByRole("textbox")
      .fill("EVG-2000");
    await page.getByRole("button", { name: "Save" }).click();
    await validateToast(page, "error", "Error adding your subscription");
  });

  test("Hides the modal after clicking the cancel button", async ({ page }) => {
    await page.goto(TASK_ROUTE);
    await page.getByTestId(TOGGLE_BUTTON_DATA_CY).click();
    await expect(page.getByTestId(MODAL_DATA_CY)).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByTestId(MODAL_DATA_CY)).toBeHidden();
  });

  test("Pulls initial values from cookies", async ({ page, context }) => {
    const triggerCookie = "task-notification-trigger";
    const subscriptionCookie = "subscription-method";

    await context.addCookies([
      {
        name: triggerCookie,
        value: "task-succeeds",
        domain: "localhost",
        path: "/",
      },
      {
        name: subscriptionCookie,
        value: "email",
        domain: "localhost",
        path: "/",
      },
    ]);

    await openSubscriptionModal(page);
    await expect(page.getByTestId(MODAL_DATA_CY)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /This task succeeds/ }),
    ).toBeVisible();
    await expect(
      page.getByTestId("notification-method-select").getByRole("button"),
    ).toContainText("Email");

    await context.clearCookies();
  });
});
