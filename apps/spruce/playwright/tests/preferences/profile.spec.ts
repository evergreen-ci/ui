import { expect, test } from "../../fixtures";
import { validateToast } from "../../helpers";

test.describe("preferences/profile", () => {
  test("saving profile info should work", async ({ page }) => {
    await page.goto("/preferences/profile");
    const saveButton = page.getByTestId("save-profile-changes-button");
    await expect(saveButton).toBeDisabled();
    await page.getByLabel("GitHub Username").fill("evergreen-user");
    await expect(saveButton).toBeEnabled();
    await saveButton.click();
    await validateToast(page, "success", "Your changes have been saved.");
  });
});
