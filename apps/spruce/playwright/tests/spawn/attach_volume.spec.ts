import { type Page, expect, test } from "../../fixtures";
import {
  isGraphQLQuery,
  mockGraphQLResponse,
  validateToast,
} from "../../helpers";

const freeVolumeId = "vol-0c66e16459646704d";
const volumeInZoneWithoutHosts =
  "1da0e996608e6871b60a92f6564bbc9cdf66ce90be1178dfb653920542a0d0f0";
const firstHostId = "i-04ade558e1e26b0ad";
const secondHostId = "i-07669e7a3cd2c238c";

const openAttachModal = async (page: Page, volume: string) => {
  await page.getByTestId(`attach-btn-${volume}`).click();
  const modal = page.getByTestId("attach-volume-modal");
  await expect(modal).toBeVisible();
  return modal;
};

test.describe("Attach volume modal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/spawn/volume");
  });

  test("Attaches a volume to the selected host", async ({ page }) => {
    await mockGraphQLResponse(page, "AttachVolumeToHost", {
      data: { attachVolumeToHost: true },
      errors: null,
    });
    const modal = await openAttachModal(page, freeVolumeId);
    const hostSelect = modal.getByTestId("host-select");
    await expect(hostSelect).toContainText(firstHostId);
    await hostSelect.click();
    await page.getByRole("option", { name: secondHostId }).click();
    await expect(hostSelect).toContainText(secondHostId);

    const request = page.waitForRequest((r) =>
      isGraphQLQuery(r, "AttachVolumeToHost"),
    );
    await modal.getByRole("button", { name: "Attach", exact: true }).click();
    expect((await request).postDataJSON().variables).toEqual({
      volumeAndHost: { volumeId: freeVolumeId, hostId: secondHostId },
    });
    await expect(modal).toBeHidden();
    await validateToast(page, "success", "Successfully mounted the volume.");
  });

  test("Shows an error toast when attaching fails", async ({ page }) => {
    await mockGraphQLResponse(page, "AttachVolumeToHost", {
      data: null,
      errors: [
        {
          message: "host is unavailable",
          path: ["attachVolumeToHost"],
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        },
      ],
    });
    const modal = await openAttachModal(page, freeVolumeId);
    await modal.getByRole("button", { name: "Attach", exact: true }).click();
    await validateToast(
      page,
      "error",
      "Error attaching volume: 'host is unavailable'",
    );
  });

  test("Disables Attach when no host is in the volume's zone", async ({
    page,
  }) => {
    const modal = await openAttachModal(page, volumeInZoneWithoutHosts);
    await expect(
      modal.getByRole("button", { name: "Attach", exact: true }),
    ).toBeDisabled();
  });

  test("Closes without attaching on Cancel, the close button, and Escape", async ({
    page,
  }) => {
    let attachRequests = 0;
    page.on("request", (r) => {
      if (isGraphQLQuery(r, "AttachVolumeToHost")) {
        attachRequests += 1;
      }
    });
    let modal = await openAttachModal(page, freeVolumeId);
    await modal.getByRole("button", { name: "Cancel" }).click();
    await expect(modal).toBeHidden();

    modal = await openAttachModal(page, freeVolumeId);
    await modal.getByRole("button", { name: "Close dialog" }).click();
    await expect(modal).toBeHidden();

    modal = await openAttachModal(page, freeVolumeId);
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    expect(attachRequests).toBe(0);
  });
});

test("Explains on click that expiration doesn't apply to a mounted volume", async ({
  page,
}) => {
  await page.goto("/spawn/volume");
  await page
    .getByTestId("spawn-volume-table")
    .getByTestId("via-table-row")
    .filter({ hasText: "vol-0ae8720b445b771b6" })
    .getByRole("button", { name: "More info" })
    .click();
  await expect(
    page.getByText("Expiration is not applicable to mounted volumes."),
  ).toBeVisible();
});
