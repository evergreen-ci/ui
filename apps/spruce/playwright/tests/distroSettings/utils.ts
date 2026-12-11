import { Page, expect } from "../../fixtures";
import { clickRadio } from "../../helpers";

type onSaveOptions = "NONE" | "DECOMMISSION" | "RESTART_JASPER" | "REPROVISION";

export const save = async (page: Page, onSaveValue?: onSaveOptions) => {
  const saveButton = page.getByTestId("save-settings-button");
  await expect(saveButton).not.toHaveAttribute("aria-disabled", "true");
  await saveButton.click();

  if (onSaveValue) {
    const radio = page.locator(`input[value="${onSaveValue}"]`);
    await clickRadio(radio);
  }

  const modal = page.getByRole("alertdialog", { name: "Save page" });
  const confirmButton = modal.getByRole("button", { name: "Save" });
  await expect(confirmButton).toBeEnabled();
  await confirmButton.click();
};
