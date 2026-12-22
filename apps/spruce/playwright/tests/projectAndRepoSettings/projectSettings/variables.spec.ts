import { expect, test } from "../../../fixtures";
import { clickCheckbox, validateToast } from "../../../helpers";
import { getProjectSettingsRoute, project } from "../constants";
import { expectSaveButtonEnabled, save } from "../utils";

test.describe("Variables page", () => {
  const origin = getProjectSettingsRoute(project);

  test.beforeEach(async ({ page }) => {
    await page.goto(origin);
    await page.getByTestId("navitem-variables").click();
  });

  test("Should not have the save button enabled on load", async ({ page }) => {
    await expectSaveButtonEnabled(page, false);
  });

  test("Should not show the move variables button", async ({ page }) => {
    await expect(page.getByTestId("promote-vars-button")).toHaveCount(0);
  });

  test("Should redact and disable private variables on saving", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .getByRole("textbox")
      .fill("sample_name");
    await expectSaveButtonEnabled(page, false);
    await page
      .getByTestId("var-value-input")
      .getByRole("textbox")
      .fill("sample_value");
    await page
      .getByTestId("var-description-input")
      .getByRole("textbox")
      .fill("Sample description");
    const privateCheckbox = page.getByRole("checkbox", {
      name: "Private",
    });
    const adminOnlyCheckbox = page.getByRole("checkbox", {
      name: "Admin Only",
    });
    await expect(privateCheckbox).toBeChecked();
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
    await expect(
      page.getByTestId("var-value-input").getByRole("textbox"),
    ).toHaveValue("{REDACTED}");
    await expect(
      page.getByTestId("var-name-input").getByRole("textbox"),
    ).toBeDisabled();
    await expect(
      page.getByTestId("var-value-input").getByRole("textbox"),
    ).toBeDisabled();
    await expect(privateCheckbox).toBeDisabled();
    await expect(adminOnlyCheckbox).toBeEnabled();
    await expect(
      page.getByTestId("var-description-input").getByRole("textbox"),
    ).toBeEnabled();
  });

  test("Typing a duplicate variable name will disable saving and show an error message", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .getByRole("textbox")
      .fill("sample_name");
    await page
      .getByTestId("var-value-input")
      .getByRole("textbox")
      .fill("sample_value");
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .first()
      .getByRole("textbox")
      .fill("sample_name");
    await page
      .getByTestId("var-value-input")
      .first()
      .getByRole("textbox")
      .fill("sample_value_2");
    const errorMessage = page.getByText(
      "Value already appears in project variables.",
    );
    await expect(errorMessage).toBeVisible();
    await expectSaveButtonEnabled(page, false);

    await page
      .getByTestId("var-name-input")
      .first()
      .getByRole("textbox")
      .fill("sample_name_2");
    await expectSaveButtonEnabled(page, true);
    await expect(errorMessage).toHaveCount(0);
  });

  test("Should correctly save an admin only variable", async ({ page }) => {
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .first()
      .getByRole("textbox")
      .fill("admin_var");
    await page
      .getByTestId("var-value-input")
      .first()
      .getByRole("textbox")
      .fill("admin_value");
    const adminOnlyCheckbox = page.getByRole("checkbox", {
      name: "Admin Only",
    });
    await clickCheckbox(adminOnlyCheckbox);
    await expect(adminOnlyCheckbox).toBeChecked();
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
  });

  test("Should persist saved variables and allow deletion", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .getByRole("textbox")
      .fill("sample_name");
    await page
      .getByTestId("var-value-input")
      .getByRole("textbox")
      .fill("sample_value");
    await page
      .getByTestId("var-description-input")
      .getByRole("textbox")
      .fill("Description for sample_name");
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .first()
      .getByRole("textbox")
      .fill("sample_name_2");
    await page
      .getByTestId("var-value-input")
      .first()
      .getByRole("textbox")
      .fill("sample_value");
    await page
      .getByTestId("var-description-input")
      .first()
      .getByRole("textbox")
      .fill("Description for sample_name_2");
    await page.getByRole("button", { name: "Add variables" }).click();
    await page
      .getByTestId("var-name-input")
      .first()
      .getByRole("textbox")
      .fill("admin_var");
    await page
      .getByTestId("var-value-input")
      .first()
      .getByRole("textbox")
      .fill("admin_value");
    await page
      .getByTestId("var-description-input")
      .first()
      .getByRole("textbox")
      .fill("Description for admin_var");
    await save(page);
    await validateToast(page, "success", "Successfully updated project");

    await page.reload();
    await expect(
      page.getByTestId("var-name-input").nth(0).getByRole("textbox"),
    ).toHaveValue("admin_var");
    await expect(
      page.getByTestId("var-description-input").nth(0).getByRole("textbox"),
    ).toHaveValue("Description for admin_var");
    await expect(
      page.getByTestId("var-name-input").nth(1).getByRole("textbox"),
    ).toHaveValue("sample_name");
    await expect(
      page.getByTestId("var-description-input").nth(1).getByRole("textbox"),
    ).toHaveValue("Description for sample_name");
    await expect(
      page.getByTestId("var-name-input").nth(2).getByRole("textbox"),
    ).toHaveValue("sample_name_2");
    await expect(
      page.getByTestId("var-description-input").nth(2).getByRole("textbox"),
    ).toHaveValue("Description for sample_name_2");

    await page.getByTestId("delete-item-button").first().click();
    await page.getByTestId("delete-item-button").first().click();
    await page.getByTestId("delete-item-button").first().click();
    await save(page);
    await validateToast(page, "success", "Successfully updated project");
    await expect(page.getByTestId("var-name-input")).toHaveCount(0);

    await page.reload();
    await expectSaveButtonEnabled(page, false);
    await expect(page.getByTestId("var-name-input")).toHaveCount(0);
  });
});
