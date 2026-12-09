import { expect, test } from "../../fixtures";
import { clickCheckbox, validateToast } from "../../helpers";
import { save } from "./utils";

test.describe("other", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin-settings");
  });

  test("can save misc settings changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page.getByLabel("Config Directory").clear();
    await page.getByLabel("Config Directory").fill("/new/config/dir");

    await page.getByLabel("GitHub PR Creator Organization").clear();
    await page
      .getByLabel("GitHub PR Creator Organization")
      .fill("new.example.com");

    await page.getByLabel("Shutdown Wait Time (secs)").clear();
    await page.getByLabel("Shutdown Wait Time (secs)").fill("45");

    await page
      .getByLabel("GitHub Organizations", { exact: true })
      .fill("neworg");
    await page
      .getByLabel("GitHub Organizations", { exact: true })
      .press("Enter");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByLabel("Config Directory")).toHaveValue(
      "/new/config/dir",
    );
    await expect(page.getByLabel("GitHub PR Creator Organization")).toHaveValue(
      "new.example.com",
    );
    await expect(page.getByLabel("Shutdown Wait Time (secs)")).toHaveValue(
      "45",
    );
    await expect(
      page
        .getByTestId("misc-settings")
        .getByTestId("filter-chip")
        .filter({ hasText: "neworg" }),
    ).toBeVisible();
  });

  test("can save cost settings changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page.getByLabel("Finance Formula").clear();
    await page.getByLabel("Finance Formula").fill("0.5");
    await page.getByLabel("Savings Plan Discount").clear();
    await page.getByLabel("Savings Plan Discount").fill("0.15");
    await page.getByLabel("On-Demand Discount").clear();
    await page.getByLabel("On-Demand Discount").fill("0.08");
    await page.getByLabel("EBS Cost Discount").clear();
    await page.getByLabel("EBS Cost Discount").fill("0.1");
    await page.getByLabel("Upload Cost Discount").clear();
    await page.getByLabel("Upload Cost Discount").fill("0.12");
    await page.getByLabel("Standard Storage Cost Discount").clear();
    await page.getByLabel("Standard Storage Cost Discount").fill("0.18");
    await page.getByLabel("Infrequent Access Storage Cost Discount").clear();
    await page
      .getByLabel("Infrequent Access Storage Cost Discount")
      .fill("0.22");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByLabel("Finance Formula")).toHaveValue("0.5");
    await expect(page.getByLabel("Savings Plan Discount")).toHaveValue("0.15");
    await expect(page.getByLabel("On-Demand Discount")).toHaveValue("0.08");
    await expect(page.getByLabel("EBS Cost Discount")).toHaveValue("0.1");
    await expect(page.getByLabel("Upload Cost Discount")).toHaveValue("0.12");
    await expect(page.getByLabel("Standard Storage Cost Discount")).toHaveValue(
      "0.18",
    );
    await expect(
      page.getByLabel("Infrequent Access Storage Cost Discount"),
    ).toHaveValue("0.22");
  });

  test("can clear S3 cost discount values", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page.getByLabel("Upload Cost Discount").clear();
    await page.getByLabel("Upload Cost Discount").fill("0.12");
    await page.getByLabel("Standard Storage Cost Discount").clear();
    await page.getByLabel("Standard Storage Cost Discount").fill("0.18");
    await page.getByLabel("Infrequent Access Storage Cost Discount").clear();
    await page
      .getByLabel("Infrequent Access Storage Cost Discount")
      .fill("0.22");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByLabel("Upload Cost Discount")).toHaveValue("0.12");
    await expect(page.getByLabel("Standard Storage Cost Discount")).toHaveValue(
      "0.18",
    );
    await expect(
      page.getByLabel("Infrequent Access Storage Cost Discount"),
    ).toHaveValue("0.22");

    await page.getByLabel("Upload Cost Discount").clear();
    await page.getByLabel("Standard Storage Cost Discount").clear();
    await page.getByLabel("Infrequent Access Storage Cost Discount").clear();

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByLabel("Upload Cost Discount")).toHaveValue("0");
    await expect(page.getByLabel("Standard Storage Cost Discount")).toHaveValue(
      "0",
    );
    await expect(
      page.getByLabel("Infrequent Access Storage Cost Discount"),
    ).toHaveValue("0");
  });

  test("can save single task host changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page.getByRole("button", { name: "Add project tasks pair" }).click();
    await page
      .getByTestId("project-id-input")
      .first()
      .fill("mongodb-mongo-v.*");
    await clickCheckbox(
      page
        .getByRole("checkbox", { name: "Treat as regular expression" })
        .first(),
    );

    await page
      .getByLabel("Allowed Tasks", { exact: true })
      .first()
      .fill("compile");
    await page
      .getByLabel("Allowed Tasks", { exact: true })
      .first()
      .press("Enter");
    await page
      .getByLabel("Allowed Tasks", { exact: true })
      .first()
      .fill("test");
    await page
      .getByLabel("Allowed Tasks", { exact: true })
      .first()
      .press("Enter");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByTestId("project-id-input")).toHaveCount(3);
    await expect(page.getByTestId("project-id-input").first()).toHaveValue(
      "mongodb-mongo-v.*",
    );
    await expect(
      page
        .getByRole("checkbox", { name: "Treat as regular expression" })
        .first(),
    ).toBeChecked();
  });

  test("can save bucket config changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const bucketConfig = page.getByTestId("bucket-config");
    await bucketConfig.getByLabel("Default Log Bucket").clear();
    await bucketConfig.getByLabel("Default Log Bucket").fill("new-log-bucket");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(
      page.getByTestId("bucket-config").getByLabel("Default Log Bucket"),
    ).toHaveValue("new-log-bucket");
  });

  test("can save SSH pairs changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const sshPairs = page.getByTestId("ssh-pairs");
    const taskHostKey = sshPairs.getByTestId("task-host-key");
    await taskHostKey.getByLabel("Name").clear();
    await taskHostKey.getByLabel("Name").fill("new-task-host-key");
    await taskHostKey.getByLabel("Secret ARN").clear();
    await taskHostKey.getByLabel("Secret ARN").fill("new-task-host-secret-arn");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(taskHostKey.getByLabel("Name")).toHaveValue(
      "new-task-host-key",
    );
    await expect(taskHostKey.getByLabel("Secret ARN")).toHaveValue(
      "new-task-host-secret-arn",
    );
  });

  test("can save expansions changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page
      .getByTestId("expansions-list")
      .getByRole("button", { name: "Add" })
      .click();
    const newExpansionsRow = page.getByTestId("expansion-item").first();
    await newExpansionsRow.getByLabel("Key").fill("NEW_VAR");
    await newExpansionsRow.getByLabel("Value").fill("new_value");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByTestId("expansion-item")).toHaveCount(2);
  });

  test("can save host jasper changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const hostJasper = page.getByTestId("host-jasper");
    await hostJasper.getByLabel("Binary Name").clear();
    await hostJasper.getByLabel("Binary Name").fill("new-jasper");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(
      page.getByTestId("host-jasper").getByLabel("Binary Name"),
    ).toHaveValue("new-jasper");
  });

  test("can save JIRA notifications changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const jiraNotifications = page.getByTestId("jira-notifications");
    await jiraNotifications
      .getByRole("button", { name: "Add new Jira project" })
      .click();

    const newJiraNotification = page
      .getByTestId("jira-custom-field-item")
      .first();
    await newJiraNotification.getByLabel("Project").fill("TEST");
    await newJiraNotification
      .getByLabel("Components", { exact: true })
      .fill("backend");
    await newJiraNotification
      .getByLabel("Components", { exact: true })
      .press("Enter");
    await newJiraNotification
      .getByLabel("Labels", { exact: true })
      .fill("feature");
    await newJiraNotification
      .getByLabel("Labels", { exact: true })
      .press("Enter");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByTestId("jira-custom-field-item")).toHaveCount(3);
  });

  test("can save spawn host changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page.getByLabel("Unexpirable Hosts Per User").clear();
    await page.getByLabel("Unexpirable Hosts Per User").fill("5");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByLabel("Unexpirable Hosts Per User")).toHaveValue(
      "5",
    );
  });

  test("can save sleep schedule changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page
      .getByLabel("Permanently Exempt Hosts", { exact: true })
      .fill("exempt-host-1");
    await page
      .getByLabel("Permanently Exempt Hosts", { exact: true })
      .press("Enter");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(
      page
        .getByTestId("sleep-schedule")
        .getByTestId("filter-chip")
        .filter({ hasText: "exempt-host-1" }),
    ).toBeVisible();
  });

  test("can save tracer configuration changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const tracerConfiguration = page.getByTestId("tracer-configuration");
    const tracerEnabledCheckbox = tracerConfiguration.getByRole("checkbox", {
      name: "Enable tracer",
    });
    await clickCheckbox(tracerEnabledCheckbox);

    await page.getByLabel("Collector Endpoint").clear();
    await page
      .getByLabel("Collector Endpoint")
      .fill("https://new-collector.example.com");

    await page.getByLabel("Trace URL Template").clear();
    await page
      .getByLabel("Trace URL Template")
      .fill("https://apm.example.com/trace/%s");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(tracerEnabledCheckbox).toBeChecked();
    await expect(page.getByLabel("Collector Endpoint")).toHaveValue(
      "https://new-collector.example.com",
    );
    await expect(page.getByLabel("Trace URL Template")).toHaveValue(
      "https://apm.example.com/trace/%s",
    );
  });

  test("can save project creation changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    const projectCreationSettings = page.getByTestId(
      "project-creation-settings",
    );
    await projectCreationSettings
      .getByRole("button", { name: "Add repository exception" })
      .click();
    const newProjectCreationException = page
      .getByTestId("repo-exception-item")
      .first();
    await newProjectCreationException.getByLabel("Owner").fill("test-owner");
    await newProjectCreationException
      .getByLabel("Repository")
      .fill("test-repo");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByTestId("repo-exception-item")).toHaveCount(1);
  });

  test("can save GitHub check run changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();

    await page.getByLabel("Check Run Limit").clear();
    await page.getByLabel("Check Run Limit").fill("25");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");
    await page.reload();

    await expect(page.getByLabel("Check Run Limit")).toHaveValue("25");
  });
});
