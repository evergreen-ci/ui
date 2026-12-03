import { expect, test } from "../../../fixtures";
import { validateToast } from "../../../helpers";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
} from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("GitHub permission groups", () => {
  const destination = getProjectSettingsRoute(
    "logkeeper",
    ProjectSettingsTabRoutes.GithubPermissionGroups,
  );

  test.beforeEach(async ({ page }) => {
    await page.goto(destination);
    await expect(page.getByText("Token Permission Groups")).toBeVisible();
  });

  test("should not have any permission groups defined", async ({ page }) => {
    await expect(page.getByTestId("permission-group")).toHaveCount(0);
    await expectSaveButtonEnabled(page, false);
  });

  test("should throw an error if permission group definitions are invalid", async ({
    page,
  }) => {
    const addPermissionGroupButton = page.getByRole("button", {
      name: /^Add permission group$/,
    });
    await expect(addPermissionGroupButton).toBeVisible();
    await addPermissionGroupButton.click();
    await expect(page.getByTestId("permission-group")).toHaveCount(1);

    const invalidGithubPermission = "invalid_github_permission";
    await page
      .getByTestId("permission-group-title-input")
      .getByRole("textbox")
      .fill("test permission group");
    await expect(page.getByTestId("add-permission-button")).toBeVisible();
    await page.getByTestId("add-permission-button").click();
    await page
      .getByTestId("permission-type-input")
      .getByRole("textbox")
      .fill(invalidGithubPermission);
    await page
      .getByTestId("permission-value-input")
      .getByRole("button")
      .click();
    await page.getByRole("option", { name: "Write" }).click();
    await expectSaveButtonEnabled(page, true);
    await save(page);
    await validateToast(page, "error", "There was an error saving the project");
  });

  test("should be able to save permission group, then delete it", async ({
    page,
  }) => {
    const addPermissionGroupButton = page.getByRole("button", {
      name: /^Add permission group$/,
    });
    await expect(addPermissionGroupButton).toBeVisible();
    await addPermissionGroupButton.click();
    await expect(page.getByTestId("permission-group")).toHaveCount(1);

    await page
      .getByTestId("permission-group-title-input")
      .getByRole("textbox")
      .fill("test permission group");
    await expect(page.getByTestId("add-permission-button")).toBeVisible();
    await page.getByTestId("add-permission-button").click();
    await page
      .getByTestId("permission-type-input")
      .getByRole("textbox")
      .fill("actions");
    await page
      .getByTestId("permission-value-input")
      .getByRole("button")
      .click();
    await page.getByRole("option", { name: "Read" }).click();
    await expectSaveButtonEnabled(page, true);
    await save(page);
    await validateToast(page, "success", "Successfully updated project");

    await page.reload();
    await expect(page.getByTestId("permission-group")).toHaveCount(1);
    await page.getByTestId("delete-item-button").click();
    await expect(page.getByTestId("permission-group")).toHaveCount(0);
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
  });
});
