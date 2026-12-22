import { expect, test } from "../../fixtures";
import { hasOperationName } from "../../helpers";

const task =
  "evergreen_ubuntu1604_test_model_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48";
const failedTask =
  "evergreen_ubuntu1604_test_service_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48";
const failedTaskHostId = "i-0b5c043b26c5faf1d";

test.describe("Task metadata", () => {
  test("host link navigates to the host page", async ({ page }) => {
    await page.goto(`/task/${failedTask}`);
    await page.getByTestId("task-host-link").click();
    await expect(page).toHaveURL(`/host/${failedTaskHostId}`);
  });

  test("debug spawn host guide cue can be dismissed and spawn host link navigates to the spawn host page", async ({
    page,
  }) => {
    await page.route("**/graphql/query", async (route) => {
      if (!hasOperationName(route.request().postDataJSON(), "Task")) {
        await route.fallback();
        return;
      }
      const response = await route.fetch();
      const json = await response.json();
      json.data.task.spawnHostLink = "http://localhost:9090/spawn";
      await route.fulfill({ response, json });
    });
    await page.goto(`/task/${failedTask}`);
    await page.getByTestId("task-spawn-host-link").scrollIntoViewIfNeeded();
    const guideCueTitle = page.getByText("New: Debug Spawn Hosts");
    await expect(guideCueTitle).toBeVisible();
    await page.getByRole("button", { name: "Got it" }).click();
    await expect(guideCueTitle).toBeHidden();

    await page.getByTestId("task-spawn-host-link").click();
    await expect(page).toHaveURL(/\/spawn\/host/);
  });
});

test.describe("Stepback menu", () => {
  test("links to the previous commit's task", async ({ page }) => {
    await page.goto(`/task/${task}`);
    await page.getByRole("button", { name: "Stepback" }).click();
    await page.getByRole("menuitem", { name: /Previous commit/ }).click();
    await expect(page).not.toHaveURL(new RegExp(task));
    await expect(page).toHaveURL(/\/task\//);
  });
});
