import { expect, test } from "../../fixtures";
import { validateToast } from "../../helpers";

const distroSettingPage = "/distro/rhel71-power8-large/settings/general";

test.describe("Creating a new distro", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(distroSettingPage);
  });

  test("allows a user to create a new distro", async ({ page }) => {
    const newDistroId = "new-distro";

    await page.getByRole("button", { name: "New distro", exact: true }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page
      .getByRole("menuitem", { name: "Create new distro", exact: true })
      .click();
    await expect(page.getByTestId("create-distro-modal")).toBeVisible();
    await page
      .getByTestId("distro-id-input")
      .getByRole("textbox")
      .fill(newDistroId);
    await page.getByRole("button", { name: "Create" }).click();
    await validateToast(
      page,
      "success",
      `Created distro “${newDistroId}”`,
      true,
    );
    await expect(page).toHaveURL(`/distro/${newDistroId}/settings/general`);

    const deleteButton = page.getByRole("button", {
      name: "Delete distro",
      exact: true,
    });
    await expect(deleteButton).toBeEnabled();
    await deleteButton.click();
    const deleteModal = page.getByRole("alertdialog", {
      name: `Delete “${newDistroId}”?`,
    });
    await expect(deleteModal).toBeVisible();
    await deleteModal.getByRole("textbox").fill(newDistroId);
    await deleteModal
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await validateToast(
      page,
      "success",
      `The distro “${newDistroId}” was deleted.`,
    );
  });
});

test.describe("Copying a distro", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(distroSettingPage);
  });

  test("allows a user to copy an existing distro", async ({ page }) => {
    const copyDistroId = "copy-distro";

    await page.getByRole("button", { name: "New distro", exact: true }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page
      .getByRole("menuitem", { name: "Copy distro", exact: true })
      .click();
    await expect(page.getByTestId("copy-distro-modal")).toBeVisible();
    await page
      .getByTestId("distro-id-input")
      .getByRole("textbox")
      .fill(copyDistroId);
    await page.getByRole("button", { name: "Duplicate" }).click();
    await validateToast(
      page,
      "success",
      `Created distro “${copyDistroId}”`,
      true,
    );
    await expect(page).toHaveURL(`/distro/${copyDistroId}/settings/general`);

    const deleteButton = page.getByRole("button", {
      name: "Delete distro",
      exact: true,
    });
    await expect(deleteButton).toBeEnabled();
    await deleteButton.click();
    const deleteModal = page.getByRole("alertdialog", {
      name: `Delete “${copyDistroId}”?`,
    });
    await expect(deleteModal).toBeVisible();
    await deleteModal.getByRole("textbox").fill(copyDistroId);
    await deleteModal
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await validateToast(
      page,
      "success",
      `The distro “${copyDistroId}” was deleted.`,
    );
  });
});
