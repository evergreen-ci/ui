import { Page, expect, test } from "../../fixtures";
import {
  isGraphQLQuery,
  typeViaDatePickerDate,
  validateViaDatePickerDate,
} from "../../helpers";

const openFilter = async (page: Page, testId: string) => {
  const combobox = page.getByTestId(testId).getByRole("combobox");
  await combobox.click();
  await combobox.press("ArrowDown");
};

test.describe("status filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/project/spruce/waterfall");
  });

  test("filters on failed tasks and fetches additional from the server", async ({
    page,
  }) => {
    await expect(
      page.getByTestId("inactive-versions-button").first(),
    ).toContainText("1");
    const filteredRequest = page.waitForRequest((request) =>
      isGraphQLQuery(request, "Waterfall"),
    );
    await openFilter(page, "status-filter");
    await page.getByTestId("failed-option").click();
    expect((await filteredRequest).postDataJSON()).toMatchObject({
      variables: {
        options: {
          includeAllBuildsAndTasks: false,
          statuses: expect.arrayContaining(["failed"]),
        },
      },
    });
    await expect(page.locator("a[data-tooltip]")).toHaveCount(4);
    await expect(page.getByTestId("version-label-active")).toHaveCount(4);
    await expect(page.getByTestId("inactive-versions-button")).toHaveCount(3);
  });
});

test.describe("requester filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/project/spruce/waterfall");
  });

  test("filters on periodic builds and shows an empty state", async ({
    page,
  }) => {
    await expect(
      page.getByTestId("inactive-versions-button").first(),
    ).toContainText("1");
    await openFilter(page, "requester-filter");
    await page.getByTestId("ad_hoc-option").click();
    await expect(page.getByText("No Results Found")).toBeVisible();
    await expect(
      page.getByText("Evergreen found no builds matching the applied filters."),
    ).toBeVisible();
    await expect(page.getByTestId("search-older-commits-button")).toBeHidden();
  });

  test("filters on git tags and fetches more from the server", async ({
    page,
  }) => {
    await openFilter(page, "requester-filter");
    await page.getByTestId("git_tag_request-option").click();

    const inactiveButtons = page.getByTestId("inactive-versions-button");
    await expect(inactiveButtons).toHaveCount(3);
    await expect(inactiveButtons.nth(0)).toContainText("3");
    await expect(inactiveButtons.nth(1)).toContainText("6");
    await expect(inactiveButtons.nth(2)).toContainText("5");
    await expect(page.getByTestId("version-label-active")).toHaveCount(3);
  });

  test("removes the requester filter when the option is deselected", async ({
    page,
  }) => {
    const versionRevisions = page
      .getByTestId("version-label-active")
      .locator("code");
    const unfilteredRevisions = [
      "b0c52a7",
      "2c9056d",
      "d54e2c6",
      "d54e2c6",
      "d950163",
    ];
    await expect(versionRevisions).toHaveText(unfilteredRevisions);

    await openFilter(page, "requester-filter");
    await page.getByTestId("gitter_request-option").click();
    await expect(versionRevisions).toHaveText([
      "2c9056d",
      "d54e2c6",
      "d950163",
      "e391612",
      "04a52b2",
    ]);
    await expect(page.getByTestId("inactive-versions-button")).toHaveCount(2);

    await page.keyboard.press("Escape");
    await openFilter(page, "requester-filter");
    await page.getByTestId("gitter_request-option").click();
    await expect(page).not.toHaveURL(/requesters=/);
    await expect(versionRevisions).toHaveText(unfilteredRevisions);
  });
});

test.describe("build variant filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/project/evergreen/waterfall");
  });

  test("submitting a build variant filter updates the url, creates a badge and filters the grid to only show active builds", async ({
    page,
  }) => {
    await expect(page.getByTestId("build-variant-label")).toHaveCount(2);
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("P");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");

    const filterChip = page.getByTestId("filter-chip");
    await expect(filterChip).toHaveText("Variant: ^P$");
    await expect(page).toHaveURL(/buildVariants=%5EP%24/);
    await expect(page.getByTestId("build-variant-label")).toHaveCount(0);

    const chipDismissButton = filterChip.getByRole("button");
    await expect(chipDismissButton).toBeVisible();
    await chipDismissButton.click();
    await expect(page.getByTestId("build-variant-label")).toHaveCount(2);

    await page
      .getByRole("radiogroup", { name: "Build Variant Filter Filter Type" })
      .getByRole("radio", { name: "Regex" })
      .click();

    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("Ubuntu");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");
    await expect(page).toHaveURL(/buildVariants=Ubuntu/);
    await expect(filterChip).toHaveText("Variant: Ubuntu");

    await expect(page.getByTestId("build-variant-label")).toHaveCount(1);
    await expect(page.getByTestId("build-variant-label")).toHaveText(
      "Ubuntu 16.04",
    );
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("P");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");
    await expect(page).toHaveURL(/buildVariants=Ubuntu,P/);
  });

  test("submitting a build variant tag filter uses variantTags", async ({
    page,
  }) => {
    const filteredRequest = page.waitForRequest((request) => {
      if (!isGraphQLQuery(request, "Waterfall")) {
        return false;
      }
      const { options } = request.postDataJSON().variables;
      return !!options.variantTags?.includes("ubuntu");
    });
    await page
      .getByRole("radiogroup", { name: "Build Variant Filter Filter Type" })
      .getByRole("radio", { name: "Tag" })
      .click();
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("ubuntu");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");

    expect((await filteredRequest).postDataJSON()).toMatchObject({
      variables: { options: { variantTags: ["ubuntu"] } },
    });
    await expect(page).toHaveURL(/variantTags=ubuntu/);
    await expect(page.getByTestId("filter-chip")).toHaveText("Variant: ubuntu");
  });
});

test.describe("task filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/project/evergreen/waterfall");
  });

  test("with exact match, filters grid squares, removes inactive build variants, creates a badge, and updates the url", async ({
    page,
  }) => {
    await expect(page.getByTestId("build-variant-label")).toHaveCount(2);
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .fill("js-test");
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .press("Enter");

    await expect(page.getByTestId("build-variant-label")).toHaveCount(1);
    await expect(page).toHaveURL(/tasks=%5Ejs%5C-test%24/);
    await expect(page.getByTestId("filter-chip")).toHaveText(
      "Task: ^js\\-test$",
    );
    await expect(page.locator("a[data-tooltip]")).toHaveCount(1);
    await expect(page.locator("a[data-tooltip]")).toHaveAttribute(
      "data-tooltip",
      "js-test - Succeeded",
    );
  });

  test("with regex match, filters grid squares, removes inactive build variants, creates a badge, and updates the url", async ({
    page,
  }) => {
    await expect(page.getByTestId("build-variant-label")).toHaveCount(2);
    await page
      .getByRole("radiogroup", { name: "Task Filter Filter Type" })
      .getByRole("radio", { name: "Regex" })
      .click();

    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .fill("agent");
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .press("Enter");

    await expect(page.getByTestId("build-variant-label")).toHaveCount(1);
    await expect(page).toHaveURL(/tasks=agent/);

    const filterChips = page.getByTestId("filter-chip");
    await expect(filterChips.nth(0)).toHaveText("Task: agent");
    await expect(page.locator("a[data-tooltip]")).toHaveCount(1);
    await expect(page.locator("a[data-tooltip]")).toHaveAttribute(
      "data-tooltip",
      "test-agent - Succeeded",
    );

    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .fill("lint");
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .press("Enter");
    await expect(page).toHaveURL(/tasks=agent,lint/);
    await expect(page.getByTestId("build-variant-label")).toHaveCount(2);
    await expect(filterChips.nth(1)).toHaveText("Task: lint");
    await expect(page.locator("a[data-tooltip]")).toHaveCount(4);
  });

  test("keeps the filters and grid in place when regex errors appear", async ({
    page,
  }) => {
    const variant = page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox");
    const task = page.getByTestId("task-filter-input").getByRole("textbox");
    const status = page.getByTestId("status-filter").getByRole("combobox");
    const grid = page.getByTestId("build-variant-label").first();
    const errors = page.getByText("Invalid regular expression", {
      exact: true,
    });

    for (const name of ["Build Variant", "Task"]) {
      await page
        .getByRole("radiogroup", { name: `${name} Filter Filter Type` })
        .getByRole("radio", { name: "Regex" })
        .click();
    }
    await expect(grid).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const getPositions = () =>
      Promise.all(
        [variant, task, status, grid].map(
          async (locator) => (await locator.boundingBox())?.y,
        ),
      );
    const initial = await getPositions();

    await task.fill("(");
    await expect(errors).toHaveCount(1);
    await expect(task).toHaveAccessibleDescription(
      "Invalid regular expression",
    );
    await expect.poll(getPositions).toEqual(initial);

    await variant.fill("[");
    await expect(errors).toHaveCount(2);
    await expect(variant).toHaveAccessibleDescription(
      "Invalid regular expression",
    );
    await expect.poll(getPositions).toEqual(initial);

    await task.clear();
    await expect(errors).toHaveCount(1);
    await expect.poll(getPositions).toEqual(initial);

    await variant.clear();
    await expect(errors).toHaveCount(0);
    await expect.poll(getPositions).toEqual(initial);
  });

  test("correctly applies build variant and task filters", async ({ page }) => {
    await page
      .getByRole("radiogroup", { name: "Build Variant Filter Filter Type" })
      .getByRole("radio", { name: "Regex" })
      .click();

    await page
      .getByRole("radiogroup", { name: "Task Filter Filter Type" })
      .getByRole("radio", { name: "Regex" })
      .click();

    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .fill("Ubuntu");
    await page
      .getByTestId("build-variant-filter-input")
      .getByRole("textbox")
      .press("Enter");
    await expect(page.getByTestId("build-variant-label")).toHaveCount(1);
    await expect(page.locator("a[data-tooltip]")).toHaveCount(45);
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .fill("agent");
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .press("Enter");
    await expect(page.getByTestId("build-variant-label")).toHaveCount(1);
    await expect(page.locator("a[data-tooltip]")).toHaveCount(1);
    await expect(page.getByTestId("filter-chip")).toHaveCount(2);
  });

  test("submitting a task tag filter uses taskTags", async ({ page }) => {
    const filteredRequest = page.waitForRequest((request) => {
      if (!isGraphQLQuery(request, "Waterfall")) {
        return false;
      }
      const { options } = request.postDataJSON().variables;
      return !!options.taskTags?.includes("lint");
    });
    await page
      .getByRole("radiogroup", { name: "Task Filter Filter Type" })
      .getByRole("radio", { name: "Tag" })
      .click();
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .fill("lint");
    await page
      .getByTestId("task-filter-input")
      .getByRole("textbox")
      .press("Enter");

    expect((await filteredRequest).postDataJSON()).toMatchObject({
      variables: { options: { taskTags: ["lint"] } },
    });
    await expect(page).toHaveURL(/taskTags=lint/);
    await expect(page.getByTestId("filter-chip")).toHaveText("Task: lint");
  });
});

test.describe("date filter", () => {
  test("url query params update when date filter is applied", async ({
    page,
  }) => {
    await page.goto("/project/spruce/waterfall");
    await expect(page.getByTestId("waterfall-skeleton")).toBeHidden();
    await expect(page).toHaveURL("/project/spruce/waterfall");

    await typeViaDatePickerDate(page, {
      year: "2022",
      month: "2",
      day: "28",
    });
    await expect(page).toHaveURL(/date=2022-02-28/);
    await validateViaDatePickerDate(page, "date-picker", {
      year: "2022",
      month: "2",
      day: "28",
    });

    const activeVersion = page.getByTestId("version-label-active").nth(0);
    await expect(activeVersion.getByText("e391612")).toBeVisible();
    await expect(activeVersion).toHaveAttribute("data-highlighted", "true");
  });

  test("date is cleared when paginating", async ({ page }) => {
    await page.goto("/project/spruce/waterfall?date=2022-02-28");
    await validateViaDatePickerDate(page, "date-picker", {
      year: "2022",
      month: "2",
      day: "28",
    });
    await expect(page.getByTestId("waterfall-skeleton")).toBeHidden();
    await expect(page.getByTestId("prev-page-button")).toBeEnabled();
    await page.getByTestId("prev-page-button").click();
    await validateViaDatePickerDate(page, "date-picker");
    await expect(page).not.toHaveURL(/date/);
  });

  test("versions update correctly when date filter is applied", async ({
    page,
  }) => {
    const commit20220228 = "e391612";
    const commit20220303 = "2c9056d";

    await page.goto("/project/spruce/waterfall?date=2022-02-28");
    await expect(page.getByTestId("waterfall-skeleton")).toBeHidden();

    const versionLabels = page.getByTestId("version-labels").locator("> *");
    await expect(versionLabels).toHaveCount(5);
    await expect(versionLabels.nth(0)).toContainText(commit20220228);

    await page.goto("/project/spruce/waterfall?date=2022-03-03");
    await expect(page.getByTestId("waterfall-skeleton")).toBeHidden();
    await expect(versionLabels).toHaveCount(6);
    await expect(versionLabels.nth(0)).toContainText(commit20220303);
  });
});

test.describe("revision filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/project/spruce/waterfall");
  });

  test("filters by git commit", async ({ page }) => {
    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("git-commit-search").click();
    const modal = page.getByTestId("git-commit-search-modal");
    await expect(modal).toBeVisible();
    const commitHashInput = modal.getByRole("textbox", {
      name: "Git Commit Hash",
    });
    await commitHashInput.fill("ab49443");
    await commitHashInput.press("Enter");
    await expect(modal).toBeHidden();

    const targetVersion = page.getByTestId("version-label-active").nth(1);
    await expect(targetVersion.getByText("ab49443")).toBeVisible();
    await expect(targetVersion).toHaveAttribute("data-highlighted", "true");
  });

  test("should highlight a commit if it is passed into the url", async ({
    page,
  }) => {
    await page.goto("/project/spruce/waterfall?revision=ab49443");
    const targetVersion = page.getByTestId("version-label-active").nth(1);
    await expect(targetVersion.getByText("ab49443")).toBeVisible();
    await expect(targetVersion).toHaveAttribute("data-highlighted", "true");
  });
});

test.describe("project selection", () => {
  test("selects a project and applies current task filters", async ({
    page,
  }) => {
    await page.goto("/project/spruce/waterfall");
    await openFilter(page, "status-filter");
    await page.getByTestId("test-timed-out-option").click();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(
      "/project/spruce/waterfall?statuses=test-timed-out",
    );
    await page.getByTestId("project-select").click();
    await page
      .getByTestId("project-display-name")
      .getByText("evergreen smoke test", { exact: true })
      .click();
    await expect(page).toHaveURL(
      "/project/evergreen/waterfall?statuses=test-timed-out",
    );
  });
});

test.describe("clear all filters button", () => {
  test("clicking the clear filters button clears all parameters except for minOrder & maxOrder", async ({
    page,
  }) => {
    await page.goto(
      "/project/spruce/waterfall?buildVariants=ubuntu&maxOrder=1235&requesters=gitter_request&statuses=success&tasks=test",
    );
    await page.getByTestId("waterfall-menu").click();
    await page.getByTestId("clear-all-filters").click();

    await expect(page).not.toHaveURL(/buildVariants/);
    await expect(page).not.toHaveURL(/tasks/);
    await expect(page).not.toHaveURL(/statuses/);
    await expect(page).not.toHaveURL(/requesters/);
    await expect(page).toHaveURL(/maxOrder=1235/);
  });
});
