import { Page, expect, test } from "../../fixtures";
import {
  mockGraphQLResponse,
  selectOption,
  validateToast,
} from "../../helpers";

const VERSION_ROUTE = "/version/5e4ff3abe3c3317e352062e4/tasks";
const MODAL_DATA_CY = "patch-notification-modal";
const TOGGLE_BUTTON_DATA_CY = "notify-patch";

test.describe("Version Subscription Modal", () => {
  const openSubscriptionModal = async (page: Page) => {
    await page.goto(VERSION_ROUTE);
    await page.getByTestId(TOGGLE_BUTTON_DATA_CY).click();
  };

  const selectJiraComment = (page: Page) =>
    selectOption(page, "Notification Method", "Comment on a JIRA issue");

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

    // The selected option has no accessible name in Via, so assert the default instead of re-picking it.
    await expect(
      page.getByRole("button", { name: /This version finishes/ }),
    ).toBeVisible();
    await selectOption(page, "Notification Method", "Comment on a JIRA issue");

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
      await selectJiraComment(page);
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
      await selectJiraComment(page);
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
      await selectJiraComment(page);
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
    // The selected option has no accessible name in Via, so assert the default instead of re-picking it.
    await expect(
      page.getByRole("button", { name: /This version finishes/ }),
    ).toBeVisible();
    await selectJiraComment(page);
    await page
      .getByTestId("jira-comment-input")
      .getByRole("textbox")
      .fill("EVG-2000");
    await page.getByRole("button", { name: "Save" }).click();
    await validateToast(page, "error", "Error adding your subscription");
  });

  test("Hides the modal after clicking the cancel button", async ({ page }) => {
    await page.goto(VERSION_ROUTE);
    await page.getByTestId(TOGGLE_BUTTON_DATA_CY).click();
    await expect(page.getByTestId(MODAL_DATA_CY)).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByTestId(MODAL_DATA_CY)).toBeHidden();
  });

  test("Pulls initial values from cookies", async ({ page, context }) => {
    const triggerCookie = "version-notification-trigger";
    const subscriptionCookie = "subscription-method";

    await context.addCookies([
      {
        name: triggerCookie,
        value: "version-succeeds",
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
      page.getByRole("button", { name: /This version succeeds/ }),
    ).toBeVisible();
    await expect(
      page.getByTestId("notification-method-select").getByRole("button"),
    ).toContainText("Email");

    await context.clearCookies();
  });

  test.describe("Regex selector inputs", () => {
    test("Can add and remove regex selectors", async ({ page }) => {
      await openSubscriptionModal(page);
      await selectOption(
        page,
        "Event",
        "A build-variant in this version finishes",
      );
      await expect(page.getByTestId("regex-selector-row")).toHaveCount(0);
      const addCriteriaButton = page.getByRole("button", {
        name: "Add additional criteria",
      });
      await addCriteriaButton.click();
      await expect(page.getByTestId("regex-selector-row")).toHaveCount(1);
      await page.getByTestId("delete-item-button").first().click();
      await expect(page.getByTestId("regex-selector-row")).toHaveCount(0);
    });

    test("Selecting a regex selector type will disable that option in other regex selector type dropdowns", async ({
      page,
    }) => {
      await openSubscriptionModal(page);
      await selectOption(
        page,
        "Event",
        "A build-variant in this version finishes",
      );
      const addCriteriaButton = page.getByRole("button", {
        name: "Add additional criteria",
      });
      await addCriteriaButton.click();
      await expect(
        page.getByRole("button", { name: /Build Variant ID/ }),
      ).toBeVisible();
      await addCriteriaButton.click();
      await expect(
        page.getByRole("button", { name: /Build Variant Name/ }),
      ).toBeVisible();
      await page.getByTestId("regex-select").last().getByRole("button").click();
      await expect(
        page.getByRole("option", { name: "Build Variant ID" }),
      ).toHaveAttribute("aria-disabled", "true");
    });

    test("Regex selectors are optional for triggers that offer them", async ({
      page,
    }) => {
      await openSubscriptionModal(page);
      await selectOption(
        page,
        "Event",
        "A build-variant in this version finishes",
      );
      await selectJiraComment(page);
      await page
        .getByTestId("jira-comment-input")
        .getByRole("textbox")
        .fill("EVG-2000");
      await expect(page.getByRole("button", { name: "Save" })).toHaveAttribute(
        "aria-disabled",
        "false",
      );
      await page.getByRole("button", { name: "Save" }).click();
      await validateToast(page, "success", "Your subscription has been added");
    });

    test("Display success toast after submitting a valid form with regex selectors inputs and request succeeds", async ({
      page,
    }) => {
      await openSubscriptionModal(page);
      await selectOption(
        page,
        "Event",
        "A build-variant in this version finishes",
      );
      const addCriteriaButton = page.getByRole("button", {
        name: "Add additional criteria",
      });
      await addCriteriaButton.click();
      await selectOption(page, "Field name", "Build Variant Name");
      await page.getByTestId("regex-input").getByRole("textbox").fill("stuff");
      await selectJiraComment(page);
      await page
        .getByTestId("jira-comment-input")
        .getByRole("textbox")
        .fill("EVG-2000");
      await page.getByRole("button", { name: "Save" }).click();
      await validateToast(page, "success", "Your subscription has been added");
    });

    test("'Add Additional Criteria' button should not appear when there are enough 'Field name' dropdowns to represent all possible regex selector types for a trigger", async ({
      page,
    }) => {
      await openSubscriptionModal(page);
      await selectOption(
        page,
        "Event",
        "A build-variant in this version finishes",
      );
      const addCriteriaButton = page.getByRole("button", {
        name: "Add additional criteria",
      });
      await expect(addCriteriaButton).toHaveAttribute("aria-disabled", "false");
      await addCriteriaButton.click();
      await expect(addCriteriaButton).toHaveAttribute("aria-disabled", "false");
      await addCriteriaButton.click();
      await expect(addCriteriaButton).toBeHidden();
    });
  });
});
