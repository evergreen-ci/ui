import { Locator, Page, expect } from "@playwright/test";

/**
 * Selects an option from a LeafyGreen select component
 * @param page - The Playwright page object
 * @param label - The label of the select input
 * @param option - The option text or regex pattern to select
 * @param options - Additional options for selecting the option
 * @param options.exact - Whether to match the option text exactly (default: false)
 */
export const selectOption = async (
  page: Page | Locator,
  label: string,
  option: string | RegExp,
  options?: { exact: boolean },
): Promise<void> => {
  const button = page.getByRole("button", { name: label, exact: true });
  await expect(button).toHaveCount(1);
  await expect(button).toBeEnabled();
  await button.click();
  const listbox = page.locator('[role="listbox"]');
  await expect(listbox).toHaveCount(1);
  await listbox.getByText(option, options).click();
};

/**
 * Clears a date picker input by pressing backspace multiple times
 * LG Date Picker does not respond well to .clear()
 * @param page - The Playwright page object
 */
export const clearDatePickerInput = async (
  page: Page | Locator,
): Promise<void> => {
  const dayInput = page.locator("input[id='day']");
  await dayInput.press("Backspace");
  await dayInput.press("Backspace");
  await dayInput.press("Backspace");
  await dayInput.press("Backspace");
  await dayInput.press("Backspace");
};

/**
 * Validates the values in a date picker component
 * @param page - The Playwright page object
 * @param testId - The data-testid attribute value of the date picker
 * @param opts - The expected date values
 * @param opts.year - The expected year value
 * @param opts.month - The expected month value
 * @param opts.day - The expected day value
 */
export const validateViaDatePickerDate = async (
  page: Page | Locator,
  testId: string,
  { year = "", month = "", day = "" } = {},
): Promise<void> => {
  const picker = page.getByTestId(testId);
  for (const [segment, value] of Object.entries({ year, month, day })) {
    const field = picker.getByRole("spinbutton", {
      name: new RegExp(segment, "i"),
    });
    if (value) {
      await expect(field).toHaveAttribute("aria-valuenow", value);
    } else {
      await expect(field).toHaveAttribute("data-placeholder", "true");
    }
  }
};

export const typeViaDatePickerDate = async (
  page: Page | Locator,
  { year = "", month = "", day = "" } = {},
  testId = "date-picker",
): Promise<void> => {
  const picker = page.getByTestId(testId);
  for (const [segment, value] of Object.entries({ year, month, day })) {
    const field = picker.getByRole("spinbutton", {
      name: new RegExp(segment, "i"),
    });
    await field.click();
    await field.press("ControlOrMeta+A");
    await field.pressSequentially(value);
  }
  await picker.getByRole("spinbutton", { name: /year/i }).press("Tab");
};

export const clearViaDatePickerInput = async (
  page: Page | Locator,
  testId = "date-picker",
) => {
  const picker = page.getByTestId(testId);
  for (const segment of ["month", "day", "year"]) {
    const field = picker.getByRole("spinbutton", {
      name: new RegExp(segment, "i"),
    });
    await field.click();
    while ((await field.getAttribute("aria-valuenow")) !== null) {
      await field.press("Backspace");
    }
  }
};

export const validateDatePickerDate = async (
  page: Page | Locator,
  testId: string,
  { year = "", month = "", day = "" } = {},
): Promise<void> => {
  const datePicker = page.getByTestId(testId);

  await expect(datePicker.locator("input[id='year']")).toHaveValue(year);
  await expect(datePicker.locator("input[id='month']")).toHaveValue(month);
  await expect(datePicker.locator("input[id='day']")).toHaveValue(day);
};

/**
 * Selects a date in a LeafyGreen date picker by navigating the year/month dropdowns
 * and clicking the target day cell.
 * @param page - The Playwright page object
 * @param opts - Object describing the date to select
 * @param opts.year - The year to select (e.g., "2025")
 * @param opts.month - The abbreviated month name to select (e.g., "Feb")
 * @param opts.isoDate - The ISO date string of the day cell to click (e.g., "2025-02-28")
 * @param testId - The data-testid attribute value of the date picker (default: "date-picker")
 */
export const selectDatePickerDate = async (
  page: Page | Locator,
  { year = "", month = "", isoDate = "" } = {},
  testId = "date-picker",
): Promise<void> => {
  await page.getByTestId(testId).click();

  const options = page.getByRole("listbox").getByRole("option");

  const yearSelect = page.locator("[aria-label*='Select year' i]");
  await expect(yearSelect).toBeVisible();
  await yearSelect.click();
  await expect(options.getByText(year)).toBeVisible();
  await options.getByText(year).click();

  const monthSelect = page.locator("[aria-label*='Select month' i]");
  await expect(monthSelect).toBeVisible();
  await monthSelect.click();
  await expect(options.getByText(month)).toBeVisible();
  await options.getByText(month).click();

  await page.locator(`[data-iso='${isoDate}']`).click();
};

/**
 * Types a date into a LeafyGreen date picker by filling the year, month, and day inputs.
 * @param page - The Playwright page object
 * @param opts - The expected date values
 * @param opts.year - The year to select (e.g., "2025")
 * @param opts.month - The numerical month value to select (e.g., "02")
 * @param opts.day - The day to select (e.g., "28")
 * @param testId - The data-testid attribute value of the date picker (default: "date-picker")
 */
export const typeDatePickerDate = async (
  page: Page | Locator,
  { year = "", month = "", day = "" } = {},
  testId = "date-picker",
): Promise<void> => {
  const datePicker = page.getByTestId(testId);
  const yearInput = datePicker.locator("input[id='year']");
  const monthInput = datePicker.locator("input[id='month']");
  const dayInput = datePicker.locator("input[id='day']");

  await yearInput.fill(year);
  await monthInput.fill(month);
  await dayInput.fill(day);
};

const getViaDateSegment = (
  page: Page | Locator,
  testId: string,
  segment: "year" | "month" | "day",
) =>
  page
    .getByTestId(testId)
    .getByRole("spinbutton", { name: new RegExp(`^${segment},`) });

/**
 * Validates the values in a Via date picker component
 * @param page - The Playwright page object
 * @param testId - The data-testid attribute value of the date picker
 * @param opts - The expected date values; omit all three to expect an empty picker
 * @param opts.year - The expected year value (e.g., "2025")
 * @param opts.month - The expected month, without a leading zero (e.g., "2")
 * @param opts.day - The expected day, without a leading zero (e.g., "8")
 */
export const validateViaDatePickerDate = async (
  page: Page | Locator,
  testId: string,
  { year = "", month = "", day = "" } = {},
): Promise<void> => {
  const expected = { year, month, day };
  for (const segment of ["year", "month", "day"] as const) {
    const locator = getViaDateSegment(page, testId, segment);
    if (expected[segment]) {
      await expect(locator).toHaveAttribute("aria-valuenow", expected[segment]);
    } else {
      await expect(locator).not.toHaveAttribute("aria-valuenow");
    }
  }
};

/**
 * Types a date into a Via date picker's day, year, and month segments.
 * @param page - The Playwright page object
 * @param opts - The date to enter
 * @param opts.year - The year to enter (e.g., "2025")
 * @param opts.month - The month to enter (e.g., "2")
 * @param opts.day - The day to enter (e.g., "28")
 * @param testId - The data-testid attribute value of the date picker (default: "date-picker")
 */
export const typeViaDatePickerDate = async (
  page: Page | Locator,
  { year = "", month = "", day = "" } = {},
  testId = "date-picker",
): Promise<void> => {
  await getViaDateSegment(page, testId, "day").pressSequentially(day);
  await getViaDateSegment(page, testId, "year").pressSequentially(year);
  await getViaDateSegment(page, testId, "month").pressSequentially(month);
};

/**
 * Selects page size from the Via Pagination component.
 * @param page - Playwright page object
 * @param pageSize - The page size to select
 */
export const selectPageSize = async (page: Page, pageSize: number) => {
  const topPagination = page.getByTestId("pagination").first();
  const itemsPerPageSelect = topPagination.getByRole("button", {
    name: /Items per page/,
  });
  await itemsPerPageSelect.click();
  const listbox = page.getByRole("listbox");
  const option = listbox
    .getByRole("option")
    .filter({ hasText: new RegExp(`^${pageSize}$`) });
  await option.click();
};

/**
 * Hovers a trigger and waits for its Via tooltip to appear.
 * Via tooltips are React Aria based, and React Aria ignores hover until a
 * pointer event has established pointer modality, so a bare .hover() on a
 * freshly loaded page never opens them.
 * @param page - The Playwright page object
 * @param trigger - The locator to hover
 * @param tooltipTestId - data-testid of the tooltip content (default: "tooltip")
 * @returns The tooltip locator, once visible
 */
export const hoverForTooltip = async (
  page: Page,
  trigger: Locator,
  tooltipTestId: string = "tooltip",
): Promise<Locator> => {
  await page.mouse.move(0, 0);
  await trigger.hover();
  const tooltip = page.getByTestId(tooltipTestId);
  await expect(tooltip).toBeVisible();
  return tooltip;
};

// Re-export shared helpers from the playwright-config package.
export {
  validateToast,
  login,
  logout,
  clickCheckbox,
  clickRadio,
  mockGraphQLResponse,
  hasOperationName,
  isGraphQLQuery,
} from "@evg-ui/playwright-config/helpers";
