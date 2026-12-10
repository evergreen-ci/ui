import { Page, expect } from "../../fixtures";

const onSaveLabels = {
  NONE: "Nothing",
  DECOMMISSION: "Decommission hosts of this distro",
  RESTART_JASPER: "Restart Jasper service on running hosts of this distro",
  REPROVISION: "Reprovision running hosts of this distro",
};

type onSaveOptions = keyof typeof onSaveLabels;

export const save = async (page: Page, onSaveValue?: onSaveOptions) => {
  const saveButton = page.getByTestId("save-settings-button");
  await expect(saveButton).not.toHaveAttribute("aria-disabled", "true");
  await saveButton.click();

  const modal = page.getByRole("alertdialog", { name: "Save page" });
  if (onSaveValue) {
    await modal.getByText(onSaveLabels[onSaveValue], { exact: true }).click();
    await expect(
      modal.getByRole("radio", { name: onSaveLabels[onSaveValue] }),
    ).toBeChecked();
  }

  const confirmButton = modal.getByRole("button", { name: "Save" });
  await expect(confirmButton).toBeEnabled();
  await confirmButton.click();
};
