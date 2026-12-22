import { expect, test } from "../../fixtures";

const workstationId = "i-04ade558e1e26b0ad";

test.describe("Spawn host card", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/spawn/host?host=${workstationId}`);
  });

  test("Opens the IDE for a running workstation in a new tab", async ({
    context,
    page,
  }) => {
    await context.route(`**/host/${workstationId}/ide`, (route) =>
      route.fulfill({ body: "IDE" }),
    );
    const newTab = context.waitForEvent("page");
    await page
      .getByTestId("spawn-host-card")
      .getByRole("link", { name: "Open IDE (Deprecated)" })
      .click();
    await expect(await newTab).toHaveURL(
      new RegExp(`/host/${workstationId}/ide$`),
    );
  });

  test("Explains on click that the IDE is deprecated", async ({ page }) => {
    await page
      .getByTestId("spawn-host-card")
      .getByRole("button", { name: "More info" })
      .click();
    await expect(
      page.getByText("The Evergreen IDE is now deprecated", { exact: false }),
    ).toBeVisible();
  });
});
