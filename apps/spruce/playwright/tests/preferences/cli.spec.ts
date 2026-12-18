import { Locator, Page } from "@playwright/test";
import { expect, test } from "../../fixtures";

const cliRoute = "/preferences/cli";

const clickAndExpectRequest = async (page: Page, link: Locator) => {
  await expect(link).toHaveAttribute("href", /.+/);
  const href = (await link.getAttribute("href")) ?? "";
  await page.route(href, (route) => route.fulfill({ body: "" }));
  const request = page.waitForRequest(href);
  await link.click();
  await request;
};

test.describe("CLI tab", () => {
  test("clicking a CLI download button requests the binary", async ({
    page,
  }) => {
    await page.goto(cliRoute);
    const downloadButton = page.getByRole("link", { name: "Download" }).first();
    await expect(downloadButton).toBeVisible();
    await clickAndExpectRequest(page, downloadButton);
  });

  test("clicking a CLI download link under Show More requests the binary", async ({
    page,
  }) => {
    await page.goto(cliRoute);
    await page.getByTestId("accordion-toggle").click();
    const binaryLink = page
      .getByTestId("accordion-collapse-container")
      .getByRole("link")
      .first();
    await expect(binaryLink).toBeVisible();
    await clickAndExpectRequest(page, binaryLink);
  });

  test("clicking download file downloads the auth file", async ({ page }) => {
    await page.goto(cliRoute);
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download file" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(".evergreen.yml");
  });
});
