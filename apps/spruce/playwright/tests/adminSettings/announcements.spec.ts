import { expect, test } from "../../fixtures";
import { validateToast } from "../../helpers";
import { save } from "./utils";

test.describe("announcements", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin-settings");
  });

  test("can save after making changes", async ({ page }) => {
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();
    const bannerText = page.getByTestId("banner-text").getByRole("textbox");
    await bannerText.clear();
    await bannerText.fill("some more banner text");

    await save(page);
    await validateToast(page, "success", "Settings saved successfully");

    await page.reload();
    await expect(bannerText).toHaveValue("some more banner text");
    await expect(page.getByTestId("save-settings-button")).toBeDisabled();
  });
});
