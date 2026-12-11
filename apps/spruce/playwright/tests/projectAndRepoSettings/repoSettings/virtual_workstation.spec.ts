import { expect, test } from "../../../fixtures";
import { validateToast } from "../../../helpers";
import { getRepoSettingsRoute, repo } from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("Virtual Workstation page", () => {
  const origin = getRepoSettingsRoute(repo);

  test.beforeEach(async ({ page }) => {
    await page.goto(origin);
    await page.getByTestId("navitem-virtual-workstation").click();
  });

  test("Adds two commands and then reorders them", async ({ page }) => {
    await expectSaveButtonEnabled(page, false);

    const addCommandButton = page.getByRole("button", { name: "Add Command" });
    await addCommandButton.click();
    await page
      .getByTestId("command-input")
      .getByRole("textbox")
      .fill("command 1");
    await page
      .getByTestId("directory-input")
      .getByRole("textbox")
      .fill("mongodb.user.directory");

    await addCommandButton.click();
    await page
      .getByTestId("command-input")
      .nth(1)
      .getByRole("textbox")
      .fill("command 2");
    await save(page);
    await validateToast(page, "success", "Successfully updated repo", true);

    await page.getByTestId("array-down-button").click();
    await save(page);
    await validateToast(page, "success", "Successfully updated repo");
    await expect(
      page.getByTestId("command-input").first().getByRole("textbox"),
    ).toHaveValue("command 2");
    await expect(
      page.getByTestId("command-input").nth(1).getByRole("textbox"),
    ).toHaveValue("command 1");
  });
});
