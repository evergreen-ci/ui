import { Locator } from "@playwright/test";
import { expect, test } from "../../../fixtures";
import { validateToast } from "../../../helpers";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
} from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("GitHub app settings", () => {
  const destination = getProjectSettingsRoute(
    "spruce",
    ProjectSettingsTabRoutes.GithubAppSettings,
  );
  const permissionGroups = {
    all: "All app permissions",
    readPRs: "Read Pull Requests",
    writeIssues: "Write Issues",
  };

  test.beforeEach(async ({ page }) => {
    await page.goto(destination);
    await expect(page.getByText("Token Permission Restrictions")).toBeVisible();
  });

  test("save button should be disabled by default", async ({ page }) => {
    await expectSaveButtonEnabled(page, false);
  });

  test("should be able to replace app credentials", async ({ page }) => {
    await expect(
      page.getByTestId("replace-app-credentials-button"),
    ).toBeVisible();
    await page.getByTestId("replace-app-credentials-button").click();

    const modal = page.getByTestId("replace-github-credentials-modal");
    await expect(modal).toBeVisible();

    const confirmButton = modal.getByRole("button", { name: "Replace" });
    await expect(confirmButton).toBeDisabled();

    await page
      .getByTestId("replace-app-id-input")
      .getByRole("textbox")
      .fill("99999");
    await page
      .getByTestId("replace-private-key-input")
      .getByRole("textbox")
      .fill("new-private-key");

    await expect(confirmButton).toBeEnabled();

    await confirmButton.click();
    await validateToast(
      page,
      "success",
      "GitHub app credentials were successfully replaced.",
    );
  });

  test("should be able to save different permission groups for requesters, then return to defaults", async ({
    page,
  }) => {
    await expect(page.getByTestId("permission-group-input")).toHaveCount(8);
    // Via keeps the previous popover mounted while it closes, so wait for it
    // to go before the next option lookup.
    const choosePermissionGroup = async (trigger: Locator, name: string) => {
      await trigger.click();
      await page.getByRole("option", { name }).click();
      await expect(page.getByRole("listbox")).toHaveCount(0);
    };
    const permissionGroupInput0 = page
      .getByTestId("permission-group-input")
      .nth(0)
      .getByRole("button");
    const permissionGroupInput4 = page
      .getByTestId("permission-group-input")
      .nth(4)
      .getByRole("button");

    await choosePermissionGroup(
      permissionGroupInput0,
      permissionGroups.readPRs,
    );
    await choosePermissionGroup(
      permissionGroupInput4,
      permissionGroups.writeIssues,
    );
    await expectSaveButtonEnabled(page, true);
    await save(page);
    await validateToast(page, "success", "Successfully updated project");

    await page.reload();
    await expect(permissionGroupInput0).toContainText(permissionGroups.readPRs);
    await expect(permissionGroupInput4).toContainText(
      permissionGroups.writeIssues,
    );

    await choosePermissionGroup(permissionGroupInput0, permissionGroups.all);
    await choosePermissionGroup(permissionGroupInput4, permissionGroups.all);
    await expectSaveButtonEnabled(page, true);
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
  });
});
