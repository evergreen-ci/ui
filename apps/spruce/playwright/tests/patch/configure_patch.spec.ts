import type { Page } from "@playwright/test";
import { expect, test } from "../../fixtures";
import {
  clickCheckbox,
  isGraphQLQuery,
  mockGraphQLResponse,
} from "../../helpers";

const unactivatedPatchId = "5e6bb9e23066155a993e0f1a";
const patchWithDisplayTasks = "5e6bb9e23066155a993e0f1b";
const activatedPatchId = "5e4ff3abe3c3317e352062e4";

const getTaskCheckboxes = (page: Page) =>
  page.getByTestId("task-checkbox").getByRole("checkbox");

test.describe("Configure Patch Page", () => {
  test.describe("Initial state reflects patch data", () => {
    test("First build variant in list is selected by default", async ({
      page,
    }) => {
      await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
      await expect(
        page.getByTestId("build-variant-list-item").first(),
      ).toHaveAttribute("data-selected", "true");
    });

    test("can filter and select a build variant or downstream alias with the keyboard", async ({
      page,
    }) => {
      await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);

      const variantSearch = page.getByRole("searchbox", {
        name: "Search build variants",
      });
      await variantSearch.fill("^Windows$");
      const variant = page.getByRole("button", {
        name: "Windows",
        exact: true,
      });
      await variantSearch.press("Tab");
      await expect(variant).toBeFocused();
      await page.keyboard.press("Space");
      await expect(variant).toHaveAttribute("aria-pressed", "true");
      await expect(getTaskCheckboxes(page)).toHaveCount(7);

      const aliasSearch = page.getByRole("searchbox", {
        name: "Search downstream tasks",
      });
      await aliasSearch.fill("^logkeeper-alias");
      const alias = page.getByRole("button", {
        name: "logkeeper-alias (logkeeper)",
      });
      await aliasSearch.press("Tab");
      await expect(alias).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(alias).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.getByRole("checkbox", { name: "Add alias to patch" }),
      ).toBeVisible();
    });

    test("should allow canceling a configured patch", async ({ page }) => {
      await page.goto("/patch/5ecedafb562343215a7ff297/configure/tasks");
      await expect(page.getByTestId("cancel-button")).toBeVisible();
      await page.getByTestId("cancel-button").click();
      await expect(page).toHaveURL(
        "/version/5ecedafb562343215a7ff297/tasks?sorts=STATUS%3AASC%3BBASE_STATUS%3ADESC",
      );
    });

    test("should not allow canceling an unconfigured patch", async ({
      page,
    }) => {
      await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
      await expect(page.getByTestId("cancel-button")).toBeHidden();
    });

    test.describe("Visiting configure page from a redirect", () => {
      test("should default to the tasks tab when there isn't one in the url", async ({
        page,
      }) => {
        await page.goto(`/patch/${unactivatedPatchId}/configure`);
        const tasksTab = page.getByRole("tab", {
          name: "Configure",
          exact: true,
        });
        await expect(tasksTab).toHaveAttribute("aria-selected", "true");
        await expect(tasksTab).toBeVisible();
      });
    });

    test.describe("Visiting a configure page with display tasks", () => {
      test("should show display tasks if there are any", async ({ page }) => {
        await page.goto(`patch/${patchWithDisplayTasks}/configure/tasks`);
        await expect(page.getByText("display_task")).toBeVisible();
      });
    });

    test("Required tasks should be auto selected", async ({ page }) => {
      await page.goto(`patch/${patchWithDisplayTasks}/configure/tasks`);
      await expect(page.getByTestId("task-count-badge")).toContainText("1");
      await expect(
        page.getByRole("checkbox", { name: "test-graphql" }),
      ).toBeChecked();
    });
  });

  test.describe("Switching tabs", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`patch/${unactivatedPatchId}/configure/tasks`);
    });

    test("Should be able to switch between tabs", async ({ page }) => {
      const changesTab = page.getByRole("tab", {
        name: "Changes",
        exact: true,
      });
      await changesTab.click();
      await expect(page).toHaveURL(
        `/patch/${unactivatedPatchId}/configure/changes`,
      );
      const parametersTab = page.getByRole("tab", {
        name: "Parameters",
        exact: true,
      });
      await parametersTab.click();
      await expect(page).toHaveURL(
        `/patch/${unactivatedPatchId}/configure/parameters`,
      );
      const tasksTab = page.getByRole("tab", {
        name: "Configure",
        exact: true,
      });
      await tasksTab.click();
      await expect(page).toHaveURL(
        `/patch/${unactivatedPatchId}/configure/tasks`,
      );
    });

    test("Shows patch and file diff links in the Changes tab", async ({
      page,
    }) => {
      await mockGraphQLResponse(page, "CodeChanges", {
        data: {
          patch: {
            __typename: "Patch",
            id: unactivatedPatchId,
            moduleCodeChanges: [
              {
                __typename: "ModuleCodeChange",
                branchName: "main",
                rawLink: "/raw.diff",
                fileDiffs: [
                  {
                    __typename: "FileDiff",
                    fileName: "README.md",
                    additions: 1,
                    deletions: 0,
                    description: "Update README",
                  },
                ],
              },
            ],
          },
        },
        errors: null,
      });
      await page.getByRole("tab", { name: "Changes", exact: true }).click();

      const html = page.getByRole("link", { name: "HTML", exact: true });
      await expect(html).toHaveAttribute("href", /\/diff\?patch_number=0$/);
      await expect(
        page.getByRole("link", { name: "Raw", exact: true }),
      ).toHaveAttribute("href", "/raw.diff");
      const file = page.getByRole("link", { name: "README.md" });
      await expect(file).toHaveAttribute("href", /file_name=README\.md/);
    });

    test("Navigating away from the configure tab should disable the build variant selector", async ({
      page,
    }) => {
      await page.getByRole("tab", { name: "Changes", exact: true }).click();
      const sidebar = page.getByTestId("build-variant-select-wrapper");
      await expect(sidebar).toHaveAttribute("inert", "");
      await expect(sidebar).toHaveCSS("pointer-events", "none");
      const search = sidebar.getByRole("searchbox", {
        name: "Search build variants",
      });
      await search.evaluate((input) => input.focus());
      await expect(search).not.toBeFocused();

      await page.getByRole("tab", { name: "Configure", exact: true }).click();
      await expect(sidebar).not.toHaveAttribute("inert", "");
      await search.focus();
      await expect(search).toBeFocused();
    });
  });

  test.describe("Patch Parameters", () => {
    test.describe("Unactivated Patch", () => {
      test("Adding a parameter is reflected on the page", async ({ page }) => {
        await page.goto(`patch/${unactivatedPatchId}/configure/tasks`);
        await page
          .getByRole("tab", { name: "Parameters", exact: true })
          .click();
        await page.getByTestId("add-tag-button").click();
        await page
          .getByTestId("user-tag-key-field")
          .getByRole("textbox")
          .fill("testKey");
        await page
          .getByTestId("user-tag-value-field")
          .getByRole("textbox")
          .fill("testValue");
        await page.getByTestId("user-tag-edit-icon").click();
        await expect(page.getByTestId("user-tag-row")).toHaveCount(1);
      });
    });

    test.describe("Activated Patch", () => {
      test("Parameters cannot be added once activated", async ({ page }) => {
        await page.goto("patch/5ecedafb562343215a7ff297/configure/tasks");
        await page
          .getByRole("tab", { name: "Parameters", exact: true })
          .click();
        await expect(page.getByTestId("add-tag-button")).toBeHidden();
        await expect(page.getByTestId("parameters-disclaimer")).toBeVisible();
        await expect(
          page.getByTestId("badge-this-is-a-parameter"),
        ).toBeVisible();
        await expect(page.getByTestId("badge-my_team")).toBeVisible();
      });
    });
  });

  test.describe("Configuring a patch", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`patch/${unactivatedPatchId}/configure/tasks`);
      await expect(page.getByTestId("build-variant-list-item")).toHaveCount(11);
    });

    test("Can update patch description by typing into `Patch Name` input field", async ({
      page,
    }) => {
      const val = "michelle obama";
      const patchName = page.getByRole("textbox", { name: "Patch Name" });
      await patchName.fill(val);
      await expect(patchName).toHaveValue(val);
    });

    test("Schedule button should be disabled when no tasks are selected and enabled when they are", async ({
      page,
    }) => {
      await expect(page.getByTestId("schedule-patch")).toBeDisabled();
      await page
        .getByTestId("build-variant-list-item")
        .getByText("Race Detector")
        .click();
      await page.getByText("test-agent").click();
      await expect(page.getByTestId("schedule-patch")).toBeEnabled();
    });

    test("Clicking on unchecked tasks checks them and updates task counts", async ({
      page,
    }) => {
      await page
        .getByTestId("build-variant-list-item")
        .getByText("Windows")
        .click();
      const taskCountBadge = page
        .getByTestId("build-variant-list-item")
        .getByTestId("task-count-badge");
      await expect(taskCountBadge).toBeHidden();

      let count = 0;
      await expect(page.getByTestId("selected-task-disclaimer")).toContainText(
        `${count} tasks across 0 build variants`,
      );

      const taskCheckboxes = getTaskCheckboxes(page);
      await expect(taskCheckboxes).toHaveCount(7);

      for (const checkbox of await taskCheckboxes.all()) {
        await expect(checkbox).not.toBeChecked();
        await clickCheckbox(checkbox);
        await expect(checkbox).toBeChecked();

        count += 1;
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText(`${count} task`);
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("1 build variant");
        await expect(taskCountBadge).toBeVisible();
        await expect(taskCountBadge).toHaveText(count.toString());
      }
    });

    test("Clicking on checked tasks unchecks them and updates task counts", async ({
      page,
    }) => {
      await page
        .getByTestId("build-variant-list-item")
        .getByText("Windows")
        .click();
      const taskCheckboxes = getTaskCheckboxes(page);
      await expect(taskCheckboxes).toHaveCount(7);
      for (const checkbox of await taskCheckboxes.all()) {
        await clickCheckbox(checkbox);
      }
      const taskCountBadge = page
        .getByTestId("build-variant-list-item")
        .getByTestId("task-count-badge");
      await expect(taskCountBadge).toBeVisible();
      await expect(taskCountBadge).toContainText("7");
      await expect(page.getByTestId("selected-task-disclaimer")).toContainText(
        "7 tasks across 1 build variant",
      );

      for (const checkbox of await taskCheckboxes.all()) {
        await clickCheckbox(checkbox);
      }

      await expect(taskCountBadge).toBeHidden();
      await expect(page.getByTestId("selected-task-disclaimer")).toContainText(
        "0 tasks across 0 build variants",
      );
    });

    test.describe("Task filter input", () => {
      test("Updating the task filter input filters tasks in view", async ({
        page,
      }) => {
        await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Ubuntu 16.04", { exact: true })
          .click();
        await expect(getTaskCheckboxes(page)).toHaveCount(45);
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("0 tasks across 0 build variants");
        await page
          .getByTestId("task-filter-input")
          .getByRole("textbox")
          .fill("^dist");
        await expect(getTaskCheckboxes(page)).toHaveCount(2);
        await page.getByText("Select all tasks in view").click();
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("2 tasks across 1 build variant");
      });

      test("The task filter input works across multiple build variants", async ({
        page,
      }) => {
        await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
        await page.keyboard.down("Meta");
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Ubuntu 16.04", { exact: true })
          .click();
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Ubuntu 16.04 (Docker)")
          .click();
        await page.keyboard.up("Meta");
        await expect(getTaskCheckboxes(page)).toHaveCount(46);
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("0 tasks across 0 build variants");
        await page
          .getByTestId("task-filter-input")
          .getByRole("textbox")
          .fill("dist");
        await expect(getTaskCheckboxes(page)).toHaveCount(2);
        await page.getByText("Select all tasks in view").click();
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("4 tasks across 2 build variants");
        await page
          .getByTestId("task-filter-input")
          .getByRole("textbox")
          .clear();
      });
    });

    test.describe("Select/Deselect All checkbox", () => {
      test("Checking Select All should check/uncheck all task checkboxes", async ({
        page,
      }) => {
        const taskCheckboxes = getTaskCheckboxes(page);
        await expect(taskCheckboxes).toHaveCount(1);

        const selectAllCheckbox = page.getByRole("checkbox", {
          name: "Select all tasks in this variant",
        });
        await clickCheckbox(selectAllCheckbox);
        for (const checkbox of await taskCheckboxes.all()) {
          await expect(checkbox).toBeChecked();
        }

        await clickCheckbox(selectAllCheckbox);
        for (const checkbox of await taskCheckboxes.all()) {
          await expect(checkbox).not.toBeChecked();
        }
      });

      test("Checking all task checkboxes should check the Select All checkbox", async ({
        page,
      }) => {
        const taskCheckboxes = getTaskCheckboxes(page);
        await expect(taskCheckboxes).toHaveCount(1);
        const selectAllCheckbox = page.getByRole("checkbox", {
          name: "Select all tasks in this variant",
        });
        await expect(selectAllCheckbox).not.toBeChecked();
        for (const checkbox of await taskCheckboxes.all()) {
          await clickCheckbox(checkbox);
        }
        await expect(selectAllCheckbox).toBeChecked();
      });

      test("Unchecking all task checkboxes should uncheck the Select All checkbox", async ({
        page,
      }) => {
        const taskCheckboxes = getTaskCheckboxes(page);
        await expect(taskCheckboxes).toHaveCount(1);
        for (const checkbox of await taskCheckboxes.all()) {
          await clickCheckbox(checkbox);
          await expect(checkbox).toBeChecked();
        }
        const selectAllCheckbox = page.getByRole("checkbox", {
          name: "Select all tasks in this variant",
        });
        await expect(selectAllCheckbox).toBeChecked();
        for (const checkbox of await taskCheckboxes.all()) {
          await clickCheckbox(checkbox);
          await expect(checkbox).not.toBeChecked();
        }
        await expect(selectAllCheckbox).not.toBeChecked();
      });

      test("A mixture of checked and unchecked task checkboxes sets the Select All checkbox in an indeterminate state", async ({
        page,
      }) => {
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        const taskCheckboxes = getTaskCheckboxes(page);
        await expect(taskCheckboxes).toHaveCount(6);
        const firstCheckbox = taskCheckboxes.first();
        await clickCheckbox(firstCheckbox);
        await expect(
          page.getByTestId("select-all-checkbox").getByRole("checkbox"),
        ).toBeChecked({ indeterminate: true });
      });

      test("Selecting all tasks on an indeterminate state should check all the checkboxes", async ({
        page,
      }) => {
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        const taskCheckboxes = getTaskCheckboxes(page);
        await expect(taskCheckboxes).toHaveCount(6);
        await clickCheckbox(taskCheckboxes.first());

        const selectAllCheckbox = page.getByRole("checkbox", {
          name: "Select all tasks in this variant",
        });
        await expect(selectAllCheckbox).toBeChecked({ indeterminate: true });
        await clickCheckbox(selectAllCheckbox);
        for (const checkbox of await taskCheckboxes.all()) {
          await expect(checkbox).toBeChecked();
        }
        await expect(selectAllCheckbox).toBeChecked();
        await clickCheckbox(selectAllCheckbox);
        for (const checkbox of await taskCheckboxes.all()) {
          await expect(checkbox).not.toBeChecked();
        }
      });
    });

    test.describe("Build variant selection", () => {
      test("Should be able to select and unselect an individual task and have task count be reflected in variant tab badge and task count label", async ({
        page,
      }) => {
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        const testAgentCheckbox = page.getByRole("checkbox", {
          name: "test-agent",
        });
        await clickCheckbox(testAgentCheckbox);
        await expect(page.getByTestId("task-count-badge")).toHaveCount(1);
        await expect(page.getByTestId("task-count-badge")).toContainText("1");

        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("1 task across 1 build variant");
        await clickCheckbox(testAgentCheckbox);
        await expect(page.getByTestId("task-count-badge")).toBeHidden();
        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("0 tasks across 0 build variants");
      });

      test("Selecting multiple build variants should display deduplicated task checkboxes", async ({
        page,
      }) => {
        await page.keyboard.down("Meta");
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.1 POWER8")
          .click();
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Race Detector")
          .click();
        await page.keyboard.up("Meta");
        await expect(
          page.getByRole("checkbox", { name: "test-agent" }),
        ).toHaveCount(1);
      });

      test("Deselecting multiple build variants should remove the associated tasks", async ({
        page,
      }) => {
        await page.keyboard.down("Meta");
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Race Detector")
          .click();
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.1 POWER8")
          .click();
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        await expect(getTaskCheckboxes(page)).toHaveCount(8);
      });

      test("Checking a deduplicated task between multiple build variants updates the task within each selected build variant", async ({
        page,
      }) => {
        await page.keyboard.down("Meta");
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.1 POWER8")
          .click();
        await page.keyboard.up("Meta");
        const testAgentCheckbox = page.getByRole("checkbox", {
          name: "test-agent",
        });
        await expect(testAgentCheckbox).toHaveCount(1);
        await clickCheckbox(testAgentCheckbox);
        const taskCountBadge = page
          .getByTestId("build-variant-select-wrapper")
          .getByTestId("task-count-badge");
        await expect(taskCountBadge.nth(0)).toContainText("1");
        await expect(taskCountBadge.nth(1)).toContainText("1");

        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        await expect(testAgentCheckbox).toBeChecked();

        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.1 POWER8")
          .click();
        await expect(testAgentCheckbox).toBeChecked();

        // Deselect the buttons and reset
        await clickCheckbox(testAgentCheckbox);
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        await clickCheckbox(testAgentCheckbox);
      });

      test.describe("Selecting/deselecting all multiple buildvariants", () => {
        test("Should be able to select all tasks from multiple build variants", async ({
          page,
        }) => {
          await page
            .getByTestId("build-variant-list-item")
            .getByText("RHEL 7.2 zLinux")
            .click();

          const variant1TaskCount = await getTaskCheckboxes(page).count();

          await page
            .getByTestId("build-variant-list-item")
            .getByText("RHEL 7.1 POWER8")
            .click();

          const variant2TaskCount = await getTaskCheckboxes(page).count();

          await page.keyboard.down("Meta");
          await page
            .getByTestId("build-variant-list-item")
            .getByText("RHEL 7.2 zLinux")
            .click();

          const selectAllCheckbox = page.getByRole("checkbox", {
            name: "Select all tasks in these variants",
          });
          await clickCheckbox(selectAllCheckbox);
          const taskCheckboxes = getTaskCheckboxes(page);
          const count = await taskCheckboxes.count();
          for (let i = 0; i < count; i++) {
            await expect(taskCheckboxes.nth(i)).toBeChecked();
          }

          await expect(
            page.getByTestId("selected-task-disclaimer"),
          ).toContainText(
            `${variant1TaskCount + variant2TaskCount} tasks across 2 build variants`,
          );

          await page.keyboard.up("Meta");
        });

        test("Should be able to deselect all tasks from multiple build variants", async ({
          page,
        }) => {
          await page
            .getByTestId("build-variant-list-item")
            .getByText("RHEL 7.2 zLinux")
            .click();

          const selectAllCheckbox = page.getByRole("checkbox", {
            name: /Select all tasks in this variant|Select all tasks in these variants/,
          });
          await clickCheckbox(selectAllCheckbox);

          const taskCheckboxes = getTaskCheckboxes(page);
          let count = await taskCheckboxes.count();
          for (let i = 0; i < count; i++) {
            await expect(taskCheckboxes.nth(i)).toBeChecked();
          }

          await page
            .getByTestId("build-variant-list-item")
            .getByText("RHEL 7.1 POWER8")
            .click();
          await clickCheckbox(selectAllCheckbox);

          count = await taskCheckboxes.count();
          for (let i = 0; i < count; i++) {
            await expect(taskCheckboxes.nth(i)).toBeChecked();
          }

          await page.keyboard.down("Meta");
          await page
            .getByTestId("build-variant-list-item")
            .getByText("RHEL 7.2 zLinux")
            .click();
          await clickCheckbox(selectAllCheckbox);

          count = await taskCheckboxes.count();
          for (let i = 0; i < count; i++) {
            await expect(taskCheckboxes.nth(i)).not.toBeChecked();
          }

          await expect(
            page.getByTestId("selected-task-disclaimer"),
          ).toContainText("0 tasks across 0 build variants");
        });
      });

      test("Shift+click will select the clicked build variant along with all build variants between the clicked build variant and the first selected build variant in the list", async ({
        page,
      }) => {
        await page
          .getByTestId("build-variant-list-item")
          .getByText("RHEL 7.2 zLinux")
          .click();
        await page.keyboard.down("Shift");
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Windows")
          .click();

        await expect(page.locator("[data-selected=true]")).toHaveCount(6);
      });
    });

    test.describe("Selecting a trigger alias", () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
        await page
          .getByTestId("trigger-alias-list-item")
          .getByText("logkeeper-alias")
          .click();
      });

      test("Should show one disabled task", async ({ page }) => {
        await expect(
          page.getByTestId("alias-task-checkbox").getByRole("checkbox"),
        ).toHaveCount(1);
        await expect(
          page.getByTestId("alias-task-checkbox").getByRole("checkbox"),
        ).toBeDisabled();
        await expect(
          page.getByTestId("alias-task-checkbox").getByRole("checkbox"),
        ).not.toBeChecked();
      });

      test("Should update the 'Select all' label", async ({ page }) => {
        await expect(
          page.getByRole("checkbox", { name: "Add alias to patch" }),
        ).toBeVisible();
      });

      test("Clicking 'Add alias to patch' should update the task count and select the disabled task", async ({
        page,
      }) => {
        const taskCountBadge = page
          .getByTestId("trigger-alias-list-item")
          .getByTestId("task-count-badge");
        await expect(taskCountBadge).toBeHidden();

        const addAliasCheckbox = page.getByRole("checkbox", {
          name: "Add alias to patch",
        });
        await clickCheckbox(addAliasCheckbox);

        await expect(
          page.getByTestId("selected-task-disclaimer"),
        ).toContainText("0 tasks across 0 build variants, 1 trigger alias");

        await expect(taskCountBadge).toBeVisible();
        await expect(taskCountBadge).toHaveText("1");

        await expect(
          page.getByTestId("alias-task-checkbox").getByRole("checkbox"),
        ).toBeChecked();
      });

      test("Cmd+click will select the clicked trigger alias along with the build variant and will show a checkbox for the trigger alias", async ({
        page,
      }) => {
        await page.keyboard.down("Meta");
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Windows")
          .click();
        await expect(page.getByTestId("alias-checkbox")).toHaveCount(1);
        await expect(page.locator("[data-selected=true]")).toHaveCount(2);
      });

      test("Updates the badge count when the trigger alias is deselected", async ({
        page,
      }) => {
        const addAliasCheckbox = page.getByRole("checkbox", {
          name: "Add alias to patch",
        });
        await clickCheckbox(addAliasCheckbox);
        const taskCountBadge = page
          .getByTestId("trigger-alias-list-item")
          .getByTestId("task-count-badge");
        await expect(taskCountBadge).toBeVisible();
        await clickCheckbox(addAliasCheckbox);
        await expect(taskCountBadge).toBeHidden();
      });
    });
  });

  test.describe("Scheduling a patch", () => {
    test("Schedule stays unavailable until the task estimate finishes", async ({
      page,
    }) => {
      const estimate = Promise.withResolvers<void>();
      await page.route("**/graphql/query", async (route) => {
        if (
          isGraphQLQuery(route.request(), "PatchConfigureGeneratedTaskCounts")
        ) {
          await estimate.promise;
        }
        await route.fallback();
      });

      try {
        await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
        await page
          .getByTestId("build-variant-list-item")
          .getByText("Race Detector")
          .click();
        await clickCheckbox(
          page.getByRole("checkbox", { name: "test-agent", exact: true }),
        );
        await expect(
          page.getByText("Still estimating total task count"),
        ).toBeVisible();
        await expect(page.getByTestId("schedule-patch")).toBeDisabled();
      } finally {
        estimate.resolve();
      }

      await expect(
        page.getByText("Still estimating total task count"),
      ).toBeHidden();
      await expect(page.getByTestId("schedule-patch")).toBeEnabled();
    });

    test("Clicking 'Schedule' button schedules patch and redirects to patch page", async ({
      page,
    }) => {
      await page.goto(`/patch/${unactivatedPatchId}/configure/tasks`);
      await mockGraphQLResponse(page, "SchedulePatch", {
        data: {
          schedulePatch: {
            id: activatedPatchId,
            description: "cypress_v10: turn on retries",
            author: "person",
            status: "created",
            activated: true,
            alias: "",
            variantsTasks: [
              {
                name: "ubuntu1604",
                tasks: ["test"],
              },
            ],
            parameters: [
              {
                key: "a",
                value: "b",
              },
            ],
            version: {
              id: activatedPatchId,
            },
            tasks: ["test"],
            variants: ["ubuntu1604"],
          },
        },
        errors: null,
      });
      await page
        .getByTestId("build-variant-list-item")
        .getByText("Race Detector")
        .click();
      await page
        .getByRole("checkbox", { name: "test-agent", exact: true })
        .press("Space");
      await page
        .getByRole("textbox", { name: "Patch Name" })
        .fill("Updated patch name");
      const scheduleButton = page.getByTestId("schedule-patch");
      await expect(scheduleButton).toBeEnabled();
      const [request] = await Promise.all([
        page.waitForRequest((request) =>
          isGraphQLQuery(request, "SchedulePatch"),
        ),
        scheduleButton.click(),
      ]);
      expect(request.postDataJSON().variables).toMatchObject({
        patchId: unactivatedPatchId,
        configure: {
          description: "Updated patch name",
          parameters: [],
          patchTriggerAliases: [],
          variantsTasks: [expect.objectContaining({ tasks: ["test-agent"] })],
        },
      });
      await expect(page).toHaveURL(
        `/version/${activatedPatchId}/tasks?sorts=STATUS%3AASC%3BBASE_STATUS%3ADESC`,
      );
    });
  });
});
