import { type Page, expect, test } from "../../fixtures";
import {
  clickCheckbox,
  clickRadio,
  hoverForTooltip,
  isGraphQLQuery,
  mockGraphQLResponse,
  validateToast,
} from "../../helpers";

const expirableHostId = "i-092593689871a50dc";
const unexpirableWorkstationId = "i-04ade558e1e26b0ad";
const successMessage = "Successfully triggered host status update!";

const getHostRow = (page: Page, hostId: string) =>
  page
    .getByTestId("spawn-host-table")
    .getByTestId("via-table-row")
    .filter({ hasText: hostId });

const overrideHost = async (
  page: Page,
  hostId: string,
  overrides: Record<string, unknown>,
) => {
  await page.route("**/graphql/query", async (route) => {
    if (!isGraphQLQuery(route.request(), "MyHosts")) {
      await route.fallback();
      return;
    }
    const response = await route.fetch();
    const json = await response.json();
    json.data.myHosts = json.data.myHosts.map((host: { id: string }) =>
      host.id === hostId ? { ...host, ...overrides } : host,
    );
    await route.fulfill({ response, json });
  });
};

const mockStatusUpdate = async (page: Page, hostId: string, status: string) => {
  await mockGraphQLResponse(page, "UpdateSpawnHostStatus", {
    errors: null,
    data: {
      updateSpawnHostStatus: { __typename: "Host", id: hostId, status },
    },
  });
};

const waitForStatusUpdate = async (page: Page) => {
  const request = await page.waitForRequest((r) =>
    isGraphQLQuery(r, "UpdateSpawnHostStatus"),
  );
  return request.postDataJSON().variables.updateSpawnHostStatusInput;
};

test.describe("Spawn host row actions", () => {
  test.describe("SSH command", () => {
    test("Copies the SSH command and keeps the tooltip open to confirm it", async ({
      page,
    }) => {
      await page.goto("/spawn/host");
      const copyButton = getHostRow(page, unexpirableWorkstationId).getByRole(
        "button",
        { name: "SSH Command" },
      );
      const tooltip = await hoverForTooltip(
        page,
        copyButton,
        "copy-ssh-tooltip",
      );
      await expect(tooltip).toHaveText("Must be on VPN to connect to host");

      await copyButton.click();
      await expect(tooltip).toHaveText("Copied!");
      const clipboardText = await page.evaluate(() =>
        navigator.clipboard.readText(),
      );
      expect(clipboardText).toMatch(/^ssh ubuntu@\S+$/);
    });

    test("Explains why SSH and Edit are disabled for a terminated host", async ({
      page,
    }) => {
      await overrideHost(page, expirableHostId, { status: "terminated" });
      await page.goto("/spawn/host");
      const row = getHostRow(page, expirableHostId);

      const copyButton = row.getByRole("button", { name: "SSH Command" });
      await expect(copyButton).toBeDisabled();
      await page.mouse.move(0, 0);
      await copyButton.locator("..").hover();
      await expect(page.getByRole("tooltip")).toHaveText(
        "Host must be running in order to SSH",
      );

      const editButton = row.getByRole("button", { name: "Edit" });
      await expect(editButton).toBeDisabled();
      await editButton.locator("..").hover();
      await expect(
        page.getByRole("tooltip", {
          name: "Can only edit a spawn host when the status is stopped or running",
        }),
      ).toBeVisible();

      await expect(
        row.getByRole("button", { name: "Reboot host" }),
      ).toBeDisabled();
      await expect(
        row.getByRole("button", { name: "Delete host" }),
      ).toBeDisabled();
    });
  });

  test.describe("Changing host status", () => {
    test("Pauses an expirable host without a prompt", async ({ page }) => {
      await mockStatusUpdate(page, expirableHostId, "stopping");
      await page.goto("/spawn/host");
      const update = waitForStatusUpdate(page);
      await getHostRow(page, expirableHostId)
        .getByRole("button", { name: "Pause host" })
        .click();
      expect(await update).toEqual({ hostId: expirableHostId, action: "STOP" });
      await validateToast(page, "success", successMessage);
    });

    test("Starts a stopped host", async ({ page }) => {
      await overrideHost(page, expirableHostId, { status: "stopped" });
      await mockStatusUpdate(page, expirableHostId, "starting");
      await page.goto("/spawn/host");
      const row = getHostRow(page, expirableHostId);
      await expect(
        row.getByRole("button", { name: "Reboot host" }),
      ).toBeDisabled();
      const update = waitForStatusUpdate(page);
      await row.getByRole("button", { name: "Start host" }).click();
      expect(await update).toEqual({
        hostId: expirableHostId,
        action: "START",
      });
      await validateToast(page, "success", successMessage);
    });

    test("Pauses an unexpirable host with a sleep schedule indefinitely", async ({
      page,
    }) => {
      await overrideHost(page, unexpirableWorkstationId, {
        sleepSchedule: {
          __typename: "SleepSchedule",
          dailyStartTime: "08:00",
          dailyStopTime: "20:00",
          nextStartTime: "2030-01-01T13:00:00Z",
          permanentlyExempt: false,
          shouldKeepOff: false,
          temporarilyExemptUntil: null,
          timeZone: "America/New_York",
          wholeWeekdaysOff: [0, 6],
        },
      });
      await mockStatusUpdate(page, unexpirableWorkstationId, "stopping");
      await page.goto("/spawn/host");
      await getHostRow(page, unexpirableWorkstationId)
        .getByRole("button", { name: "Pause host" })
        .click();

      const modal = page.getByTestId("pause-sleep-schedule-modal");
      await expect(modal).toBeVisible();
      await expect(
        modal.getByRole("button", { name: /^Pause host until/ }),
      ).toBeVisible();
      await clickRadio(
        modal.getByRole("radio", { name: "Pause host indefinitely" }),
      );

      const update = waitForStatusUpdate(page);
      await modal
        .getByRole("button", { name: "Pause host indefinitely" })
        .click();
      expect(await update).toEqual({
        hostId: unexpirableWorkstationId,
        action: "STOP",
        shouldKeepOff: true,
      });
      await expect(modal).toBeHidden();
      await validateToast(page, "success", successMessage);
    });

    test("Reboots a running host after confirming", async ({ page }) => {
      await mockStatusUpdate(page, expirableHostId, "running");
      await page.goto("/spawn/host");
      await getHostRow(page, expirableHostId)
        .getByRole("button", { name: "Reboot host" })
        .click();
      await expect(
        page.getByText(`Reboot host “${expirableHostId}”?`),
      ).toBeVisible();
      const update = waitForStatusUpdate(page);
      await page.getByRole("button", { name: "Yes" }).click();
      expect(await update).toEqual({
        hostId: expirableHostId,
        action: "REBOOT",
      });
      await validateToast(page, "success", successMessage);
    });

    test("Requires an acknowledgement before terminating an unexpirable workstation", async ({
      page,
    }) => {
      await mockStatusUpdate(page, unexpirableWorkstationId, "terminated");
      await page.goto("/spawn/host");
      await getHostRow(page, unexpirableWorkstationId)
        .getByRole("button", { name: "Delete host" })
        .click();
      const confirmButton = page.getByRole("button", { name: "Yes" });
      await expect(confirmButton).toBeDisabled();

      await clickCheckbox(
        page.getByRole("checkbox", {
          name: "I understand that this host is a workstation and unexpirable.",
        }),
      );
      await expect(confirmButton).toBeEnabled();
      const update = waitForStatusUpdate(page);
      await confirmButton.click();
      expect(await update).toEqual({
        hostId: unexpirableWorkstationId,
        action: "TERMINATE",
      });
      await validateToast(page, "success", successMessage);
    });
  });
});
