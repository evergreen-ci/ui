import { Locator, Page } from "@playwright/test";
import { expect, test } from "../../fixtures";
import { mockGraphQLResponse } from "../../helpers";

const cliRoute = "/preferences/cli";

const clientBinaries = [
  {
    __typename: "ClientBinary",
    arch: "amd64",
    displayName: "Linux 64-bit",
    os: "linux",
    url: "https://example.com/clients/linux_amd64/evergreen",
  },
  {
    __typename: "ClientBinary",
    arch: "arm64",
    displayName: "Linux ARM 64-bit",
    os: "linux",
    url: "https://example.com/clients/linux_arm64/evergreen",
  },
];

const binaryRequestUrl = async (page: Page, link: Locator) => {
  const context = page.context();
  await context.route("https://example.com/clients/**", (route) =>
    route.fulfill({ body: "" }),
  );
  const request = context.waitForEvent("request", (r) =>
    r.url().includes("/clients/"),
  );
  await link.click();
  return (await request).url();
};

test.describe("CLI tab", () => {
  test.beforeEach(async ({ page }) => {
    await mockGraphQLResponse(page, "ClientConfig", {
      errors: null,
      data: {
        clientConfig: {
          __typename: "ClientConfig",
          clientBinaries,
          latestRevision: "2026-12-01",
        },
      },
    });
    await page.goto(cliRoute);
  });

  test("clicking a CLI download button requests the binary", async ({
    page,
  }) => {
    const downloadButton = page.getByRole("link", {
      name: "Download",
      exact: true,
    });
    expect(await binaryRequestUrl(page, downloadButton)).toBe(
      clientBinaries[0].url,
    );
  });

  test("clicking a CLI download link under Show More requests the binary", async ({
    page,
  }) => {
    await page.getByText("Show More").click();
    const binaryLink = page.getByRole("link", {
      name: clientBinaries[1].displayName,
    });
    expect(await binaryRequestUrl(page, binaryLink)).toBe(
      clientBinaries[1].url,
    );
  });

  test("clicking download file downloads the auth file", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download file" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("evergreen.yml");
  });
});
