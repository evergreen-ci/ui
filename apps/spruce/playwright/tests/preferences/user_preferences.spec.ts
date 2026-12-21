import { expect, test } from "../../fixtures";
import { selectOption } from "../../helpers";

const baseRoute = "/preferences";

test.describe("user preferences pages", () => {
  test("visiting /preferences should redirect to the profile tab", async ({
    page,
  }) => {
    await page.goto(baseRoute);
    await expect(page).toHaveURL(`${baseRoute}/profile`);
  });

  test("should be able to navigate between tabs using the side nav", async ({
    page,
  }) => {
    await page.goto(baseRoute);
    await expect(page.getByTestId("preferences-tab-title")).toHaveText(
      "Profile",
    );
    await page.getByTestId("notifications-nav-tab").click();
    await expect(page.getByTestId("preferences-tab-title")).toHaveText(
      "Notifications",
    );
  });

  test("can save explicit profile preferences and restore their defaults", async ({
    page,
  }) => {
    await page.goto(baseRoute);
    const timezone = page.getByRole("button", { name: /Timezone/ });
    const region = page.getByRole("button", { name: /AWS Region/ });
    const dateFormat = page.getByRole("button", { name: /Date Format/ });
    const save = page.getByRole("button", { name: "Save changes" });

    await selectOption(page, "Timezone", "Eastern Time", { exact: true });
    await selectOption(page, "AWS Region", "us-east-1", { exact: true });
    await selectOption(page, "Date Format", /^yyyy-MM-dd -/);
    await save.click();
    await expect(page.getByText("Your changes have been saved.")).toBeVisible();
    await page.reload();
    await expect(timezone).toContainText("Eastern Time");
    await expect(region).toContainText("us-east-1");
    await expect(dateFormat).toContainText("yyyy-MM-dd");

    await selectOption(page, "Timezone", "Browser time zone");
    await selectOption(page, "AWS Region", "First available region");
    await selectOption(page, "Date Format", "Default date format");
    await save.click();
    await expect(page.getByText("Your changes have been saved.")).toBeVisible();
    await page.reload();
    await expect(timezone).toContainText("Browser time zone");
    await expect(region).toContainText("First available region");
    await expect(dateFormat).toContainText("Default date format");
    await expect(save).toBeDisabled();
  });

  test("disabling task review should hide review button on a task page", async ({
    page,
  }) => {
    const failedTaskRoute =
      "/task/evergreen_ubuntu1604_test_service_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48";

    await page.goto(failedTaskRoute);

    await page.getByRole("button", { name: "Mark reviewed" }).click();
    await expect(
      page.getByRole("button", { name: "Mark unreviewed" }),
    ).toBeVisible();

    await page.getByTestId("user-dropdown-link").click();
    const settingsLink = page.getByRole("menuitem", { name: "UI Settings" });
    await settingsLink.click();

    const toggle = page.getByLabel("Task review");
    await expect(toggle).toBeChecked();
    await page.getByText("Task review", { exact: true }).click();
    await expect(toggle).not.toBeChecked();

    await page.goBack();
    await expect(
      page.getByRole("button", { name: "Mark unreviewed" }),
    ).toHaveCount(0);
  });
});
