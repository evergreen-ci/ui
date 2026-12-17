import { expect, test } from "../../fixtures";
import { selectOption } from "../../helpers";

test.describe("distroSettings/navigation", () => {
  test.describe("using the distro dropdown", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/distro/localhost/settings");
    });

    test("navigates to distro when clicked", async ({ page }) => {
      await page.getByTestId("distro-select").click();
      const listbox = page.getByRole("listbox");
      await expect(listbox.getByText("Admin-only")).toBeVisible();
      await expect(listbox.getByRole("option").last()).toContainText(
        "localhost2",
      );
      await listbox.getByText("rhel71-power8-large").click();
      await expect(page).not.toHaveURL(/\/distro\/localhost/);
      await expect(page).toHaveURL(/\/distro\/rhel71-power8-large/);
    });

    test("can navigate to the task queue for the selected distro", async ({
      page,
    }) => {
      await expect(
        page
          .getByRole("navigation", { name: "Distro Settings", exact: true })
          .getByRole("link", { name: "Task Queue", exact: true }),
      ).toHaveAttribute("href", "/task-queue/localhost");
    });

    test("can navigate to the image build information for the selected distro", async ({
      page,
    }) => {
      await expect(
        page
          .getByRole("navigation", { name: "Distro Settings", exact: true })
          .getByRole("link", { name: "Image Build Information", exact: true }),
      ).toHaveAttribute("href", "/image/ubuntu2204/build-information");
    });

    test("can navigate to the image event log for the selected distro", async ({
      page,
    }) => {
      await expect(
        page
          .getByRole("navigation", { name: "Distro Settings", exact: true })
          .getByRole("link", { name: "Image Event Log", exact: true }),
      ).toHaveAttribute("href", "/image/ubuntu2204/event-log");
    });

    test.describe("warning modal", () => {
      test("warns when navigating away with unsaved changes and allows returning", async ({
        page,
      }) => {
        await page.getByLabel("Notes").fill("my note");
        await expect(page.getByTestId("save-settings-button")).toBeEnabled();
        await page.getByTestId("waterfall-link").click();
        await expect(
          page.getByTestId("navigation-warning-modal"),
        ).toBeVisible();
        await page.getByRole("button", { name: "Cancel" }).click();
        await expect(page.getByTestId("navigation-warning-modal")).toHaveCount(
          0,
        );
        await expect(page).toHaveURL("/distro/localhost/settings/general");
      });

      test.describe("modifying the distro provider", () => {
        test.beforeEach(async ({ page }) => {
          await page.goto(
            "/distro/ubuntu1604-container-test/settings/provider",
          );
        });

        test("warns when navigating to another tab after provider changed and allows save", async ({
          page,
        }) => {
          await selectOption(page, "Provider", "Static");
          await expect(page.getByTestId("save-settings-button")).toBeEnabled();
          await page.getByRole("link", { name: "Task Settings" }).click();
          await expect(
            page.getByTestId("provider-warning-banner"),
          ).toBeVisible();
        });

        test("shows the standard save warning modal when non-provider fields have changed", async ({
          page,
        }) => {
          const userDataInput = page.getByRole("textbox", {
            name: "User data",
          });
          await userDataInput.fill("test user data");
          await expect(page.getByTestId("save-settings-button")).toBeEnabled();
          await page.getByTestId("waterfall-link").click();
          await expect(
            page.getByTestId("navigation-warning-modal"),
          ).toBeVisible();
          await expect(page.getByTestId("provider-warning-banner")).toHaveCount(
            0,
          );
        });
      });
    });
  });

  test.describe("settings carry-over between distros", () => {
    test("does not carry an unsaved field into another distro after switching", async ({
      page,
    }) => {
      const unsavedNote = "an unsaved note";

      await page.goto("/distro/localhost/settings/general");

      // Make, but do not save, an edit on the first distro.
      await page.getByLabel("Notes").fill(unsavedNote);
      await expect(page.getByTestId("save-settings-button")).toBeEnabled();

      // Switch to another distro and leave past the unsaved-changes guard.
      await page.getByTestId("distro-select").click();
      await page.getByRole("listbox").getByText("rhel71-power8-large").click();
      await expect(page.getByTestId("navigation-warning-modal")).toBeVisible();
      await page.getByRole("button", { name: "Leave" }).click();
      await expect(page).toHaveURL(/\/distro\/rhel71-power8-large\/settings/);

      // The new distro must show its own data, not the stale edit.
      await expect(page.getByLabel("Notes")).not.toHaveValue(unsavedNote);
    });
  });

  test.describe("/distros redirect route", () => {
    test("should redirect to the first distro available", async ({ page }) => {
      await page.goto("/distros");
      await expect(page).not.toHaveURL(/\/distros$/);
      await expect(page).toHaveURL("/distro/archlinux-test/settings/general");
    });
  });
});
