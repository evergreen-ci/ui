import { addDays, addMonths, format, subDays } from "date-fns";
import { debugSpawnHostsDocumentationUrl } from "constants/externalResources";
import { expect, test } from "../../fixtures";
import {
  clearViaDatePickerInput,
  clickCheckbox,
  clickRadio,
  typeViaDatePickerDate,
  validateViaDatePickerDate,
} from "../../helpers";

const ascendingSortSpawnHostOrderByHostId = [
  "i-04ade558e1e26b0ad",
  "i-07669e7a3cd2c238c",
  "i-092593689871a50dc",
];
const descendingSortSpawnHostOrderByHostId = [
  "i-092593689871a50dc",
  "i-07669e7a3cd2c238c",
  "i-04ade558e1e26b0ad",
];
const descendingSortSpawnHostOrderByExpiration = [
  "i-092593689871a50dc",
  "i-07669e7a3cd2c238c",
  "i-04ade558e1e26b0ad",
];
const ascendingSortSpawnHostOrderByExpiration = [
  "i-04ade558e1e26b0ad",
  "i-07669e7a3cd2c238c",
  "i-092593689871a50dc",
];

const hostTaskId =
  "evergreen_ubuntu1604_dist_patch_33016573166a36bd5f46b4111151899d5c4e95b1_5ecedafb562343215a7ff297_20_05_27_21_39_46";
const distroId = "windows-64-vs2015-small";
const projectSetupCheckboxLabel =
  "Use project-specific setup script defined at /path";
const setupScriptCheckboxLabel = "Define setup script to run after host";
const startHostsCheckboxLabel =
  "Also start any hosts this task started (if applicable)";
const loadDataCheckboxLabel = "Load data for dist";

const toDatePickerDate = (date: Date) => ({
  day: format(date, "d"),
  month: format(date, "M"),
  year: format(date, "yyyy"),
});

test.describe("Spawn Host page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/spawn/host");
  });

  test("Visiting the spawn host page should display all of your spawned hosts", async ({
    page,
  }) => {
    await expect(
      page.getByTestId("spawn-host-table").getByTestId("via-table-row"),
    ).toHaveCount(3);
  });

  test("Visiting the spawn host page should not have any cards expanded by default", async ({
    page,
  }) => {
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(0);
  });

  test("Clicking a spawn host row's details button should toggle the host card", async ({
    page,
  }) => {
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(0);

    const firstDetailsButton = page
      .getByTestId("spawn-host-table")
      .getByRole("button", { name: "View details" })
      .first();
    await firstDetailsButton.click();
    await expect(firstDetailsButton).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("spawn-host-card")).toBeVisible();

    await firstDetailsButton.click();
    await expect(firstDetailsButton).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(0);
  });

  test("Visiting the spawn host page with an id in the url should open that host's details", async ({
    page,
  }) => {
    await page.goto("/spawn/host?host=i-092593689871a50dc");
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(1);
    await expect(page.getByTestId("spawn-host-card")).toBeVisible();
    await expect(
      page
        .getByTestId("spawn-host-table")
        .getByTestId("via-table-row")
        .filter({ hasText: "i-092593689871a50dc" })
        .getByRole("button", { name: "View details" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("Visiting the spawn host page with an unknown id in the url should not open any details", async ({
    page,
  }) => {
    await page.goto("/spawn/host?host=does-not-exist");
    await expect(
      page.getByTestId("spawn-host-table").getByTestId("via-table-row"),
    ).toHaveCount(3);
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(0);
  });

  test("Closing the details panel should close the open host", async ({
    page,
  }) => {
    const detailsButton = page
      .getByTestId("spawn-host-table")
      .getByRole("button", { name: "View details for i-092593689871a50dc" });
    await detailsButton.click();
    await expect(page.getByTestId("spawn-host-card")).toBeVisible();

    await page.getByRole("button", { name: "Close details" }).click();
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(0);
    await expect(detailsButton).toHaveAttribute("aria-pressed", "false");

    await detailsButton.click();
    await expect(page.getByTestId("spawn-host-card")).toHaveCount(1);
  });

  test("Clicking on the Event Log link should redirect to /host/:hostId", async ({
    page,
  }) => {
    await page
      .getByTestId("spawn-host-table")
      .getByTestId("via-table-row")
      .filter({ hasText: "i-092593689871a50dc" })
      .getByRole("button", { name: "View details" })
      .click();
    await page.getByRole("link", { name: "View event log" }).click();
    await expect(page).toHaveURL("/host/i-092593689871a50dc");
  });

  test("Opening another host's details should replace the open host", async ({
    page,
  }) => {
    const table = page.getByTestId("spawn-host-table");
    const firstButton = table.getByRole("button", {
      name: "View details for i-092593689871a50dc",
    });
    await firstButton.click();
    const card = page.getByTestId("spawn-host-card");
    await expect(card).toHaveCount(1);

    await table
      .getByRole("button", { name: "View details for i-04ade558e1e26b0ad" })
      .click();
    await expect(card).toHaveCount(1);
    await expect(
      page.getByRole("link", { name: "View event log" }),
    ).toHaveAttribute("href", "/host/i-04ade558e1e26b0ad");
    await expect(firstButton).toHaveAttribute("aria-pressed", "false");
  });

  test.describe("Spawn host card sorting", () => {
    test("Clicking on the host column header should sort spawn hosts by ascending order, then descending, then remove sort", async ({
      page,
    }) => {
      const hostSortControl = page.getByRole("button", {
        name: "Sort by Host",
      });
      await hostSortControl.click();
      const rows = page
        .getByTestId("spawn-host-table")
        .getByTestId("via-table-row");
      for (let i = 0; i < ascendingSortSpawnHostOrderByHostId.length; i++) {
        await expect(rows.nth(i)).toContainText(
          ascendingSortSpawnHostOrderByHostId[i],
        );
      }
      await hostSortControl.click();
      for (let i = 0; i < descendingSortSpawnHostOrderByHostId.length; i++) {
        await expect(rows.nth(i)).toContainText(
          descendingSortSpawnHostOrderByHostId[i],
        );
      }
      await hostSortControl.click();
      await expect(rows).toHaveCount(3);
    });

    test("Clicking on the expiration column header should sort the hosts by ascending order, then descending, then remove sort", async ({
      page,
    }) => {
      const expiresInSortControl = page.getByRole("button", {
        name: "Sort by Expires In",
      });
      await expiresInSortControl.click();
      const rows = page
        .getByTestId("spawn-host-table")
        .getByTestId("via-table-row");
      for (let i = 0; i < ascendingSortSpawnHostOrderByExpiration.length; i++) {
        await expect(rows.nth(i)).toContainText(
          ascendingSortSpawnHostOrderByExpiration[i],
        );
      }
      await expiresInSortControl.click();
      for (
        let i = 0;
        i < descendingSortSpawnHostOrderByExpiration.length;
        i++
      ) {
        await expect(rows.nth(i)).toContainText(
          descendingSortSpawnHostOrderByExpiration[i],
        );
      }
      await expiresInSortControl.click();
      await expect(rows).toHaveCount(3);
    });
  });

  test.describe("Spawn host modal", () => {
    test("Should disable 'Unexpirable Host' radio box when max number of unexpirable hosts is met (2)", async ({
      page,
    }) => {
      await page.getByRole("button", { name: "Spawn a host" }).click();
      await page.getByTestId("distro-input").click();
      await page.getByTestId("distro-option-ubuntu1804-workstation").click();

      const expirableHostButton = page.getByRole("radio", {
        name: "Expirable Host",
        exact: true,
      });
      await expect(expirableHostButton).toBeEnabled();

      const unexpirableHostButton = page.getByRole("radio", {
        name: "Unexpirable Host",
        exact: true,
      });
      await expect(unexpirableHostButton).toBeDisabled();

      await expect(
        page.getByText("You have reached the max number of unexpirable hosts"),
      ).toBeVisible();
    });

    test("Clicking on the spawn host button should open a spawn host modal", async ({
      page,
    }) => {
      await expect(page.getByTestId("spawn-host-modal")).toHaveCount(0);
      await page.getByRole("button", { name: "Spawn a host" }).click();
      await expect(page.getByTestId("spawn-host-modal")).toBeVisible();
    });

    test("Visiting the spawn host page with the proper url param should open the spawn host modal by default", async ({
      page,
    }) => {
      await page.goto("/spawn/host?spawnHost=True");
      await expect(page.getByTestId("spawn-host-modal")).toBeVisible();
    });

    test("Closing the spawn host modal removes the 'spawnHost' query param from the url and hides the modal", async ({
      page,
    }) => {
      await page.goto("/spawn/host?spawnHost=True");
      await expect(page.getByTestId("spawn-host-modal")).toBeVisible();
      await expect(page).toHaveURL("/spawn/host?spawnHost=True");
      await page
        .getByTestId("spawn-host-modal")
        .getByRole("button", { name: "Cancel" })
        .click();
      await expect(page).not.toHaveURL("/spawn/host?spawnHost=True");
      await expect(page.getByTestId("spawn-host-modal")).toHaveCount(0);
    });

    test("Visiting the spawn host page with a taskId url param should render additional options at the bottom of the modal", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=rhel71-power8-large&taskId=${hostTaskId}`,
      );
      const projectSetupCheckbox = page.getByRole("checkbox", {
        name: projectSetupCheckboxLabel,
      });
      const loadDataCheckbox = page.getByRole("checkbox", {
        name: loadDataCheckboxLabel,
      });
      const startHostsCheckbox = page.getByRole("checkbox", {
        name: startHostsCheckboxLabel,
      });

      await expect(projectSetupCheckbox).toHaveCount(1);
      await expect(loadDataCheckbox).toHaveCount(1);
      await expect(startHostsCheckbox).toHaveCount(1);
    });

    test("Debug Mode docs open without changing the checkbox", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=rhel71-power8-large&taskId=${hostTaskId}`,
      );
      const modal = page.getByTestId("spawn-host-modal");
      const checkbox = modal.getByRole("checkbox", {
        name: /Spawn host in Debug Mode/,
      });
      const link = modal.getByRole("link", { name: /Debug Mode/ });
      await page
        .context()
        .route(debugSpawnHostsDocumentationUrl, (route) =>
          route.fulfill({ status: 200 }),
        );

      await expect(checkbox).not.toBeChecked();
      const popup = page.waitForEvent("popup");
      await link.click();
      await expect(await popup).toHaveURL(debugSpawnHostsDocumentationUrl);
      await expect(checkbox).not.toBeChecked();
    });

    test("Unchecking 'Load data for dist' hides nested checkbox selections and checking shows them", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=rhel71-power8-large&taskId=${hostTaskId}`,
      );
      await expect(page.getByTestId("spawn-host-modal")).toBeVisible();
      const loadDataCheckbox = page.getByRole("checkbox", {
        name: loadDataCheckboxLabel,
      });
      const projectSetupCheckbox = page.getByRole("checkbox", {
        name: projectSetupCheckboxLabel,
      });
      const startHostsCheckbox = page.getByRole("checkbox", {
        name: startHostsCheckboxLabel,
      });

      await expect(loadDataCheckbox).toBeChecked();
      await expect(projectSetupCheckbox).toHaveCount(1);
      await expect(startHostsCheckbox).toHaveCount(1);

      await clickCheckbox(loadDataCheckbox);
      await expect(loadDataCheckbox).not.toBeChecked();
      await expect(projectSetupCheckbox).toHaveCount(0);
      await expect(startHostsCheckbox).toHaveCount(0);
    });

    test("Visiting the spawn host page with a task and distro supplied in the url should populate the distro input", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=${distroId}&taskId=${hostTaskId}`,
      );
      await expect(page.getByTestId("spawn-host-modal")).toBeVisible();
      await expect(
        page.getByTestId("distro-input").getByTestId("dropdown-value"),
      ).toContainText(distroId);
    });

    test("The virtual workstation dropdown should filter any volumes that aren't a home volume", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=${distroId}&taskId=${hostTaskId}`,
      );
      const modal = page.getByTestId("spawn-host-modal");
      await expect(modal).toBeVisible();
      const distroInput = modal.getByTestId("distro-input");
      await expect(distroInput.getByTestId("dropdown-value")).toContainText(
        distroId,
      );
      await distroInput.click();
      await expect(page.getByText("Admin-only distros")).toHaveCount(0);
      await page.getByTestId("distro-option-ubuntu1804-workstation").click();
      await expect(
        page.getByTestId("volume-select").getByRole("button"),
      ).toBeDisabled();
    });

    test("ArrowDown respects the minimum virtual workstation volume size", async ({
      page,
    }) => {
      await page.goto(
        "/spawn/host?spawnHost=True&distroId=ubuntu1804-workstation",
      );
      const modal = page.getByTestId("spawn-host-modal");
      await clickRadio(modal.getByRole("radio", { name: "Attach new volume" }));
      const volumeSize = modal.getByLabel("Volume size (GB)");

      await volumeSize.fill("1");
      await volumeSize.press("ArrowDown");
      await expect(volumeSize).toHaveValue("1");
      await expect(volumeSize).not.toHaveAttribute("aria-invalid", "true");
      await volumeSize.press("ArrowUp");
      await expect(volumeSize).toHaveValue("2");
    });

    test("Clicking 'Add new key' hides the key name dropdown and shows the key value text area", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=${distroId}&taskId=${hostTaskId}`,
      );
      await expect(page.getByTestId("key-select")).toBeVisible();
      await expect(page.getByTestId("key-value-text-area")).toHaveCount(0);
      const addNewKeyRadio = page.getByRole("radio", { name: "Add new key" });
      await clickRadio(addNewKeyRadio);
      await expect(page.getByTestId("key-select")).toHaveCount(0);
      await expect(page.getByTestId("key-value-text-area")).toBeVisible();
    });

    test("Checking 'Run Userdata script on start' shows the user data script text area", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=${distroId}&taskId=${hostTaskId}`,
      );
      const userDataScriptInput = page.getByRole("textbox", {
        name: "Userdata Script",
      });
      await expect(userDataScriptInput).toHaveCount(0);
      const userDataScriptCheckbox = page.getByRole("checkbox", {
        name: "Run Userdata script on start",
      });
      await clickCheckbox(userDataScriptCheckbox);
      await expect(userDataScriptInput).toBeVisible();
    });

    test("Checking 'Define setup script...' shows the setup script text area", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=${distroId}&taskId=${hostTaskId}`,
      );
      const modal = page.getByTestId("spawn-host-modal");
      await expect(modal).toBeVisible();

      const setupScriptInput = modal.getByRole("textbox", {
        name: "Setup Script",
      });
      const projectSetupScriptCheckbox = modal.getByRole("checkbox", {
        name: projectSetupCheckboxLabel,
      });
      await expect(projectSetupScriptCheckbox).toBeChecked();
      await expect(setupScriptInput).toHaveCount(0);
      await clickCheckbox(projectSetupScriptCheckbox);

      const setupScriptCheckbox = modal.getByRole("checkbox", {
        name: setupScriptCheckboxLabel,
      });
      await expect(setupScriptCheckbox).toBeEnabled();
      await clickCheckbox(setupScriptCheckbox);
      await expect(setupScriptInput).toHaveCount(1);
    });

    test("Conditionally disables setup script and project setup script checkboxes based on the other's value", async ({
      page,
    }) => {
      await page.goto(
        `/spawn/host?spawnHost=True&distroId=${distroId}&taskId=${hostTaskId}`,
      );
      const modal = page.getByTestId("spawn-host-modal");
      await expect(modal).toBeVisible();

      const projectCheckbox = modal.getByRole("checkbox", {
        name: projectSetupCheckboxLabel,
      });
      const setupCheckbox = modal.getByRole("checkbox", {
        name: setupScriptCheckboxLabel,
      });

      await expect(projectCheckbox).toBeChecked();
      await expect(projectCheckbox).toBeEnabled();
      await expect(setupCheckbox).toBeDisabled();

      await clickCheckbox(projectCheckbox);
      await expect(projectCheckbox).not.toBeChecked();
      await expect(projectCheckbox).toBeEnabled();
      await expect(setupCheckbox).toBeEnabled();

      await clickCheckbox(setupCheckbox);
      await expect(projectCheckbox).toBeDisabled();
      await expect(setupCheckbox).toBeEnabled();
    });
  });

  test("Allows editing a modal with sleep schedule enabled and validates dates", async ({
    page,
  }) => {
    await page.getByTestId("edit-host-button").nth(2).click();

    const modal = page.getByTestId("edit-spawn-host-modal").nth(2);
    await expect(modal).toBeVisible();

    const timeZoneButton = modal.getByRole("button", {
      name: /Time Zone|Coordinated Universal Time/,
    });
    await timeZoneButton.click();
    await page
      .getByRole("option", { name: "Coordinated Universal Time" })
      .click();

    const saveButton = page.getByRole("button", { name: "Save" });

    // Set a valid near-future date
    const validDate = toDatePickerDate(addDays(new Date(), 7));
    await typeViaDatePickerDate(page, validDate);
    await validateViaDatePickerDate(page, "date-picker", validDate);
    await expect(saveButton).toHaveAttribute("aria-disabled", "false");

    // Set a date in the past
    await clearViaDatePickerInput(page);
    const pastDate = toDatePickerDate(subDays(new Date(), 1));
    await typeViaDatePickerDate(page, pastDate);
    await validateViaDatePickerDate(page, "date-picker", pastDate);
    await expect(saveButton).toHaveAttribute("aria-disabled", "true");

    // Set a date too far in the future
    await clearViaDatePickerInput(page);
    const farFutureDate = toDatePickerDate(addMonths(new Date(), 2));
    await typeViaDatePickerDate(page, farFutureDate);
    await validateViaDatePickerDate(page, "date-picker", farFutureDate);
    await expect(saveButton).toHaveAttribute("aria-disabled", "true");
  });
});
