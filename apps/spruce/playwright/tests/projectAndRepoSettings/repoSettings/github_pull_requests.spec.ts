import { expect, test } from "../../../fixtures";
import { clickRadio, validateToast } from "../../../helpers";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
  getRepoSettingsRoute,
  projectUseRepoEnabled,
  repo,
} from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("A repo that has GitHub webhooks enabled", () => {
  const destination = getRepoSettingsRoute(
    repo,
    ProjectSettingsTabRoutes.PullRequests,
  );

  test.beforeEach(async ({ page }) => {
    await page.goto(destination);
    await expectSaveButtonEnabled(page, false);
  });

  test("Allows enabling manual PR testing", async ({ page }) => {
    const radioBox = page.getByTestId("manual-pr-testing-enabled-radio-box");
    const enabledRadio = radioBox.getByRole("radio", { name: "Enabled" });
    await clickRadio(enabledRadio);
    await expect(enabledRadio).toBeChecked();
  });

  test("Saving a patch definition shows a success toast and a read-only copy on the project page", async ({
    page,
  }) => {
    const errorBanner = page.getByTestId("error-banner").filter({
      hasText:
        "A GitHub Patch Definition must be specified for this feature to run.",
    });
    await expect(errorBanner).toBeVisible();

    await page.getByRole("button", { name: "Add patch definition" }).click();
    await expect(errorBanner).toBeHidden();
    await expectSaveButtonEnabled(page, false);

    await page
      .getByTestId("variant-tags-input")
      .first()
      .getByRole("textbox")
      .fill("vtag");
    await page
      .getByTestId("task-tags-input")
      .first()
      .getByRole("textbox")
      .fill("ttag");
    await expectSaveButtonEnabled(page, true);

    await save(page);
    await validateToast(page, "success", "Successfully updated repo");

    await page.goto(
      getProjectSettingsRoute(
        projectUseRepoEnabled,
        ProjectSettingsTabRoutes.PullRequests,
      ),
    );

    const patchDefAccordion = page.getByText("Repo Patch Definition 1");
    await patchDefAccordion.click();

    const variantTagsInput = page
      .getByTestId("variant-tags-input")
      .getByRole("textbox");
    await expect(variantTagsInput).toHaveValue("vtag");
    await expect(variantTagsInput).toHaveJSProperty("readOnly", true);
    await variantTagsInput.focus();
    await expect(variantTagsInput).toBeFocused();

    const taskTagsInput = page
      .getByTestId("task-tags-input")
      .getByRole("textbox");
    await expect(taskTagsInput).toHaveValue("ttag");
    await expect(taskTagsInput).toHaveJSProperty("readOnly", true);

    await expect(errorBanner).toBeHidden();
  });
});
