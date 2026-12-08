import { expect, test } from "../../../fixtures";
import { clickCheckbox, clickRadio, validateToast } from "../../../helpers";
import {
  ProjectSettingsTabRoutes,
  getProjectSettingsRoute,
  getRepoSettingsRoute,
  project,
  projectUseRepoEnabled,
  repo,
} from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("Project Settings when defaulting to repo", () => {
  const origin = getProjectSettingsRoute(projectUseRepoEnabled);

  test.beforeEach(async ({ page }) => {
    await page.goto(origin);
  });

  test.describe("General Settings page", () => {
    test("Save button is disabled on load and shows a link to the repo", async ({
      page,
    }) => {
      await expectSaveButtonEnabled(page, false);
      await expect(page.getByTestId("attached-repo-link")).toHaveAttribute(
        "href",
        `${getRepoSettingsRoute(repo)}`,
      );
    });

    test("Preserves edits to the form when navigating between settings tabs and does not show a warning modal", async ({
      page,
    }) => {
      await expect(
        page.getByTestId("spawn-host-input").getByRole("textbox"),
      ).toHaveValue("/path");
      await page
        .getByTestId("spawn-host-input")
        .getByRole("textbox")
        .fill("/path/test");
      await expectSaveButtonEnabled(page, true);
      await page.getByTestId("navitem-access").click();
      await expect(page.getByTestId("navigation-warning-modal")).toHaveCount(0);
      await page.getByTestId("navitem-general").click();
      await expect(
        page.getByTestId("spawn-host-input").getByRole("textbox"),
      ).toHaveValue("/path/test");
      await expectSaveButtonEnabled(page, true);
    });

    test("Shows a 'Default to Repo' button on page", async ({ page }) => {
      const defaultToRepoButton = page.getByRole("button", {
        name: "Default to repo on page",
      });
      await expect(defaultToRepoButton).toBeVisible();
    });

    test("Shows only two radio boxes even when rendering a project that inherits from repo", async ({
      page,
    }) => {
      await expect(
        page.getByTestId("enabled-radio-box").locator("> *"),
      ).toHaveCount(2);
    });

    test("Does not default to repo value for display name", async ({
      page,
    }) => {
      await expect(
        page.getByTestId("display-name-input").getByRole("textbox"),
      ).not.toHaveAttribute("placeholder");
    });

    test("Shows a navigation warning modal that lists the general page when navigating away from project settings", async ({
      page,
    }) => {
      await page
        .getByTestId("spawn-host-input")
        .getByRole("textbox")
        .fill("/path/test");
      await expectSaveButtonEnabled(page, true);
      await page.getByText("My Patches").click();
      await expect(page.getByTestId("navigation-warning-modal")).toBeVisible();
      await expect(page.getByTestId("unsaved-pages").locator("li")).toHaveCount(
        1,
      );
      await page.keyboard.press("Escape");
    });

    test("Shows the repo value for Batch Time", async ({ page }) => {
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveAttribute("placeholder", /.+/);
    });

    test("Clicking on save button should show a success toast", async ({
      page,
    }) => {
      await page
        .getByTestId("spawn-host-input")
        .getByRole("textbox")
        .fill("/path/test");
      await save(page);
      await validateToast(page, "success", "Successfully updated project");
    });

    test("Saves when batch time is updated", async ({ page }) => {
      await page.getByTestId("batch-time-input").getByRole("textbox").clear();
      await page
        .getByTestId("batch-time-input")
        .getByRole("textbox")
        .fill("12");
      await save(page);
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveValue("12");
      await validateToast(
        page,
        "success",
        "Successfully updated project",
        true,
      );

      await page.getByTestId("batch-time-input").getByRole("textbox").clear();
      await save(page);
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveAttribute("placeholder", "60 (Default from repo)");
      await validateToast(
        page,
        "success",
        "Successfully updated project",
        true,
      );

      await page.getByTestId("attached-repo-link").click();
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveValue("60");
      await page.getByTestId("batch-time-input").getByRole("textbox").clear();
      await save(page);
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveValue("0");
      await validateToast(page, "success", "Successfully updated repo", true);
      await page.goto(origin);
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveAttribute("placeholder", "0 (Default from repo)");

      await page.goto(getProjectSettingsRoute(project));
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveValue("60");
      await page.getByTestId("batch-time-input").getByRole("textbox").clear();
      await save(page);
      await expect(
        page.getByTestId("batch-time-input").getByRole("textbox"),
      ).toHaveValue("0");
      await validateToast(page, "success", "Successfully updated project");
    });
  });

  test.describe("Variables page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-variables").click();
      await expectSaveButtonEnabled(page, false);
    });

    test("Successfully saves variables and then promotes them using the promote variables modal", async ({
      page,
    }) => {
      await page.getByRole("button", { name: "Add variables" }).click();
      await page.getByTestId("var-name-input").getByRole("textbox").fill("a");
      await page.getByTestId("var-value-input").getByRole("textbox").fill("1");
      await page
        .getByTestId("var-description-input")
        .getByRole("textbox")
        .fill("Description for variable a");
      const privateCheckbox = page.getByRole("checkbox", { name: "Private" });
      await clickCheckbox(privateCheckbox);

      await page.getByRole("button", { name: "Add variables" }).click();
      await page
        .getByTestId("var-name-input")
        .first()
        .getByRole("textbox")
        .fill("b");
      await page
        .getByTestId("var-value-input")
        .first()
        .getByRole("textbox")
        .fill("2");
      await page
        .getByTestId("var-description-input")
        .first()
        .getByRole("textbox")
        .fill("Description for variable b");

      await page.getByRole("button", { name: "Add variables" }).click();
      await page
        .getByTestId("var-name-input")
        .first()
        .getByRole("textbox")
        .fill("c");
      await page
        .getByTestId("var-value-input")
        .first()
        .getByRole("textbox")
        .fill("3");
      await page
        .getByTestId("var-description-input")
        .first()
        .getByRole("textbox")
        .fill("Description for variable c");

      await save(page);
      await validateToast(
        page,
        "success",
        "Successfully updated project",
        true,
      );

      await page.getByTestId("promote-vars-button").click();
      await expect(page.getByTestId("promote-vars-modal")).toBeVisible();

      await expect(page.getByTestId("promote-var-checkbox")).toHaveCount(3);
      const variableToPromoteCheckbox = page
        .getByTestId("promote-var-checkbox")
        .first();
      await clickCheckbox(variableToPromoteCheckbox);

      await page.getByRole("button", { name: "Move 1 variable" }).click();
      await validateToast(
        page,
        "success",
        "Successfully moved variables to repo",
      );
    });
  });

  test.describe("GitHub Pull Requests page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-pull-requests").click();
      await expectSaveButtonEnabled(page, false);
    });

    test("Allows overriding repo patch definitions", async ({ page }) => {
      const radioBox = page.getByTestId("pr-testing-enabled-radio-box");
      const enabledRadio = radioBox.getByRole("radio", {
        name: "Enabled",
        exact: true,
      });
      await clickRadio(enabledRadio);

      const overrideRepoPatchDefinitionRadio = page.getByRole("radio", {
        name: "Override Repo Patch Definition",
        exact: true,
      });
      await clickRadio(overrideRepoPatchDefinitionRadio);
      await expect(overrideRepoPatchDefinitionRadio).toBeChecked();

      await expect(
        page.getByTestId("error-banner").filter({
          hasText:
            "A GitHub Patch Definition must be specified for this feature to run.",
        }),
      ).toBeVisible();

      await page.getByRole("button", { name: "Add patch definition" }).click();
      await page.getByText("Variant Regex").click();
      await page.getByTestId("variant-input").getByRole("textbox").fill(".*");
      await expectSaveButtonEnabled(page, false);

      await page.getByText("Variant Tags").click();
      await page.getByText("Variant Regex").click();
      await expect(
        page.getByTestId("variant-input").getByRole("textbox"),
      ).toHaveValue(".*");
      await page.getByText("Task Regex").click();
      await page.getByTestId("task-input").getByRole("textbox").fill(".*");
      await save(page);
      await validateToast(page, "success", "Successfully updated project");
    });

    test("Defaults to repo and shows the repo's disabled patch definition", async ({
      page,
    }) => {
      await expect(
        page
          .getByTestId("accordion-toggle")
          .filter({ hasText: "Repo Patch Definition 1" }),
      ).toHaveCount(0);

      await page.goto(
        getRepoSettingsRoute(repo, ProjectSettingsTabRoutes.PullRequests),
      );
      await page.getByRole("button", { name: "Add patch definition" }).click();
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
      await save(page);
      await validateToast(page, "success", "Successfully updated repo", true);

      await page.goto(
        getProjectSettingsRoute(
          projectUseRepoEnabled,
          ProjectSettingsTabRoutes.PullRequests,
        ),
      );
      await expect(page.getByTestId("default-to-repo-button")).toHaveAttribute(
        "aria-disabled",
        "false",
      );
      await page.getByTestId("default-to-repo-button").click();
      await expect(page.getByTestId("default-to-repo-modal")).toBeVisible();

      const confirmInput = page.getByLabel(
        'Type "confirm" to confirm your action',
      );
      await confirmInput.fill("confirm");
      await page
        .getByTestId("default-to-repo-modal")
        .getByRole("button", { name: "Confirm" })
        .click();
      await validateToast(
        page,
        "success",
        "Successfully defaulted page to repo",
      );
      await expect(
        page
          .getByTestId("accordion-toggle")
          .filter({ hasText: "Repo Patch Definition 1" }),
      ).toBeVisible();
    });
  });

  test.describe("GitHub Commit Checks page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-commit-checks").click();
      await expectSaveButtonEnabled(page, false);
    });

    test("Shows a warning banner when a commit check definition does not exist", async ({
      page,
    }) => {
      const enabledRadio = page
        .getByTestId("github-checks-enabled-radio-box")
        .getByRole("radio", { name: "Enabled" });
      await clickRadio(enabledRadio);
      await expect(
        page.getByTestId("warning-banner").filter({
          hasText:
            "This feature will only run if a Commit Check Definition is defined in the project or repo.",
        }),
      ).toBeVisible();
    });

    test("Returns an error on save because no commit check definitions are defined", async ({
      page,
    }) => {
      const checksEnabledRadio = page
        .getByTestId("github-checks-enabled-radio-box")
        .getByRole("radio", { name: "Enabled" });
      await clickRadio(checksEnabledRadio);
      await save(page);
      await validateToast(
        page,
        "error",
        "There was an error saving the project",
      );
    });
  });

  test.describe("GitHub Git Tags page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-git-tags").click();
      await expectSaveButtonEnabled(page, false);
    });

    test("Disables Authorized Users section based on repo settings", async ({
      page,
    }) => {
      await expect(page.getByText("Authorized Users")).toHaveCount(0);
      await expect(page.getByText("Authorized Teams")).toHaveCount(0);
    });
  });

  test.describe("GitHub Merge Queue page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-merge-queue").click();
      await expectSaveButtonEnabled(page, false);
    });

    test("Defaults to overriding repo since a patch definition is defined", async ({
      page,
    }) => {
      const overrideRepoPatchDefinitionRadio = page
        .getByTestId("mq-override-radio-box")
        .getByRole("radio", {
          name: "Override Repo Patch Definition",
          exact: true,
        });
      await expect(overrideRepoPatchDefinitionRadio).toBeChecked();
    });

    test("Shows the existing patch definition", async ({ page }) => {
      await expect(
        page.getByTestId("variant-input").getByRole("textbox"),
      ).toHaveValue("^ubuntu1604$");
      await expect(
        page.getByTestId("task-input").getByRole("textbox"),
      ).toHaveValue("^smoke-test-endpoints$");
    });
  });

  test.describe("Patch Aliases page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-patch-aliases").click();
      await expectSaveButtonEnabled(page, false);
    });

    test("Defaults to repo patch aliases", async ({ page }) => {
      const defaultToRepoRadio = page.getByRole("radio", {
        name: "Default to Repo Patch Aliases",
      });
      await expect(defaultToRepoRadio).toHaveAttribute("checked");
    });

    test("Patch aliases added before defaulting to repo patch aliases are cleared", async ({
      page,
    }) => {
      const overrideRepoPatchAliasesRadio = page.getByRole("radio", {
        name: "Override Repo Patch Aliases",
      });
      await clickRadio(overrideRepoPatchAliasesRadio);
      await expect(overrideRepoPatchAliasesRadio).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await expectSaveButtonEnabled(page, false);

      await page.getByRole("button", { name: "Add patch alias" }).click();
      await expectSaveButtonEnabled(page, false);
      await page
        .getByTestId("alias-input")
        .getByRole("textbox")
        .fill("my overriden alias name");
      await page
        .getByTestId("variant-tags-input")
        .first()
        .getByRole("textbox")
        .fill("alias variant tag 2");
      await page
        .getByTestId("task-tags-input")
        .first()
        .getByRole("textbox")
        .fill("alias task tag 2");
      await page.getByRole("button", { name: "Add task tag" }).click();
      await page
        .getByTestId("task-tags-input")
        .first()
        .getByRole("textbox")
        .fill("alias task tag 3");
      await save(page);
      await validateToast(
        page,
        "success",
        "Successfully updated project",
        true,
      );

      const defaultToRepoRadio = page.getByRole("radio", {
        name: "Default to Repo Patch Aliases",
      });
      await clickRadio(defaultToRepoRadio);
      await save(page);
      await validateToast(page, "success", "Successfully updated project");
      await expectSaveButtonEnabled(page, false);

      await clickRadio(overrideRepoPatchAliasesRadio);
      await expect(page.getByTestId("alias-row")).toHaveCount(0);
    });
  });

  test.describe("Virtual Workstation page", () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId("navitem-virtual-workstation").click();
    });

    test("Enable git clone", async ({ page }) => {
      const githubEnabledRadio = page.getByRole("radio", { name: "Enabled" });
      await clickRadio(githubEnabledRadio);
      await expect(githubEnabledRadio).toBeChecked();
      await save(page);
      await validateToast(page, "success", "Successfully updated project");
    });

    test("Add commands", async ({ page }) => {
      const defaultToRepoRadio = page.getByRole("radio", {
        name: "Default to repo (disabled)",
      });
      await expect(defaultToRepoRadio).toBeChecked();
      await expect(page.getByTestId("command-row")).toHaveCount(0);

      await page.getByTestId("attached-repo-link").click();
      await expect(page).toHaveURL(
        new RegExp(
          getRepoSettingsRoute(
            repo,
            ProjectSettingsTabRoutes.VirtualWorkstation,
          ),
        ),
      );
      await page.getByRole("button", { name: "Add Command" }).click();
      await page
        .getByTestId("command-input")
        .getByRole("textbox")
        .fill("a repo command");
      await save(page);
      await validateToast(page, "success", "Successfully updated repo", true);

      await page.goto(origin);
      await page.getByTestId("navitem-virtual-workstation").click();

      const commandRow = page.getByTestId("command-row");

      await expect(commandRow).toHaveCount(1);
      const commandInput = commandRow.getByRole("textbox", { name: "Command" });
      await expect(commandInput).toHaveValue("a repo command");
      await expect(commandInput).toBeDisabled();

      const overrideRepoCommandsRadio = page.getByRole("radio", {
        name: "Override Repo Commands",
      });
      await clickRadio(overrideRepoCommandsRadio);

      await expect(commandRow).toHaveCount(0);
      await page.getByRole("button", { name: "Add Command" }).click();
      await commandInput.fill("a project command");
      await save(page);
      await validateToast(
        page,
        "success",
        "Successfully updated project",
        true,
      );
      await expect(commandInput).toHaveValue("a project command");
      await expect(commandInput).toBeEnabled();

      const defaultToRepoCommandsRadio = page.getByRole("radio", {
        name: "Default to Repo Commands",
      });
      await clickRadio(defaultToRepoCommandsRadio);
      await expect(commandRow).toHaveCount(1);
      await expect(commandInput).toHaveValue("a repo command");
      await expect(commandInput).toBeDisabled();
      await save(page);
      await validateToast(page, "success", "Successfully updated project");

      await clickRadio(overrideRepoCommandsRadio);
      await expect(commandRow).toHaveCount(0);
    });

    test("Allows overriding without adding a command", async ({ page }) => {
      const overrideRepoCommandsRadio = page.getByRole("radio", {
        name: "Override Repo Commands",
      });
      await clickRadio(overrideRepoCommandsRadio);
      await expect(overrideRepoCommandsRadio).toBeChecked();
      await save(page);
      await validateToast(page, "success", "Successfully updated project");
      await expect(overrideRepoCommandsRadio).toBeChecked();
    });
  });
});
