import { expect, test } from "../../../fixtures";
import { clickRadio, validateToast } from "../../../helpers";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
  projectUseRepoEnabled,
} from "../constants";
import { save } from "../utils";

test.describe("Task Ownership and Foliage section", () => {
  const projectOrigin = getProjectSettingsRoute(
    projectUseRepoEnabled,
    ProjectSettingsTabRoutes.TaskOwnershipAndFoliage,
  );

  test("can set default mothra teams on the project", async ({ page }) => {
    await page.goto(projectOrigin);

    await expect(page.getByTestId("project-settings-tab-title")).toContainText(
      "Task Ownership",
    );
    const defaultMothraTeam = page
      .getByTestId("default-mothra-team")
      .getByRole("textbox");
    const defaultMothraTeamForBreakingCommit = page
      .getByTestId("default-mothra-team-for-breaking-commit")
      .getByRole("textbox");

    await defaultMothraTeam.fill("my-team");
    await defaultMothraTeamForBreakingCommit.fill("breaking-team");
    await save(page);
    await validateToast(page, "success", "Successfully updated project");

    await page.reload();
    await expect(defaultMothraTeam).toHaveValue("my-team");
    await expect(defaultMothraTeamForBreakingCommit).toHaveValue(
      "breaking-team",
    );
  });

  test("can set tag validation settings on the project", async ({ page }) => {
    await page.goto(projectOrigin);

    const validationPrefix = page
      .getByTestId("generated-task-validation-prefix")
      .getByRole("textbox");
    const trackRadioBox = page.getByTestId(
      "track-generated-task-tag-validation",
    );
    const trackEnabled = trackRadioBox.getByRole("radio", {
      name: "Enabled",
    });
    const saveButton = page.getByTestId("save-settings-button");

    // Saving is blocked while tracking is enabled without a prefix set.
    await clickRadio(trackEnabled);
    await expect(saveButton).toBeDisabled();

    await validationPrefix.fill("prefix");
    await expect(saveButton).toBeEnabled();

    await save(page);
    await validateToast(page, "success", "Successfully updated project");

    await page.reload();
    await expect(validationPrefix).toHaveValue("prefix");
    await expect(trackEnabled).toBeChecked();
  });
});
