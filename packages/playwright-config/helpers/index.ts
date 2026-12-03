import { expect, Locator, Page, Request } from "@playwright/test";
import { evergreenUrl, users } from "./constants";

/**
 * Logs in a user via API request
 * @param page - The Playwright page object
 * @param user - The user credentials to log in with
 */
export async function login(page: Page, user = users.admin): Promise<void> {
  await page.request.post(`${evergreenUrl}/login`, {
    data: user,
  });
}

/**
 * Logs out the current user
 * @param page - The Playwright page object
 */
export async function logout(page: Page): Promise<void> {
  await page.request.get(`${evergreenUrl}/logout`, {
    maxRedirects: 0,
  });
}

/**
 * Validates a toast message with the specified status and message
 * Optionally closes the toast after validation
 * @param page - The Playwright page object
 * @param status - The expected toast status/variant
 * @param message - The expected toast message
 * @param shouldClose - Whether to close the toast after validation
 */
export const validateToast = async (
  page: Page,
  status: string,
  message: string,
  shouldClose?: boolean,
) => {
  const titleId = "toast-title";
  const notification = page
    .getByRole("region", { name: "Notifications", exact: true })
    .locator("[data-sonner-toast]")
    .filter({ has: page.getByTestId(titleId), hasText: message });

  await expect(notification).toBeVisible();
  await expect(notification.getByTestId(titleId)).toHaveAttribute(
    "data-variant",
    status,
  );

  if (shouldClose) {
    await notification
      .getByRole("button", { name: "Close", exact: true })
      .click();
    await expect(notification).toBeHidden();
  }
};

const clickHiddenElementByLabel = async (locator: Locator) => {
  await expect(locator).not.toHaveAttribute("id", /undefined/);
  const id = await locator.getAttribute("id");
  const label = id
    ? locator.page().locator(`label[for="${id}"]`)
    : locator.locator("xpath=ancestor::label[1]");
  await label.click();
};

/**
 * Checkboxes are not visible in LG so they cannot be clicked directly.
 * This helper clicks the associated label instead, via the associated id attribute.
 * @param checkbox - A locator pointing to the checkbox
 */
export const clickCheckbox = async (checkbox: Locator) => {
  await clickHiddenElementByLabel(checkbox);
};

/**
 * Radio options are not visible in LG so they cannot be clicked directly.
 * This helper clicks the associated label instead, via the associated id attribute.
 * @param radio - A locator pointing to the radio button
 */
export const clickRadio = async (radio: Locator) => {
  await clickHiddenElementByLabel(radio);
};

type ResponseData = {
  errors: Array<{
    message: string;
    path: string[];
    extensions: { code: string };
  }> | null;
  data: unknown;
};

/**
 * Helper function to mock GraphQL response.
 * @param page - The Playwright page object
 * @param operationName - name of the operation to mock
 * @param responseData - The mock response data, or a function returning it (useful for stateful mocks)
 */
export async function mockGraphQLResponse(
  page: Page,
  operationName: string,
  responseData: ResponseData | (() => ResponseData),
) {
  await page.route("**/graphql/query", async (route) => {
    const request = route.request();
    const postData = request.postDataJSON();
    if (postData?.operationName === operationName) {
      const data =
        typeof responseData === "function" ? responseData() : responseData;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          errors: data.errors,
          data: data.data,
        }),
      });
    } else {
      await route.fallback();
    }
  });
}

/**
 * Helper function to check if a GraphQL request has a specific operation name
 * @param postData - The GraphQL request post data
 * @param operationName - The operation name to check for
 * @returns True if the request has the specified operation name
 */
export function hasOperationName(
  postData: unknown,
  operationName: string,
): boolean {
  return (
    typeof postData === "object" &&
    postData !== null &&
    "operationName" in postData &&
    (postData as { operationName: string }).operationName === operationName
  );
}

/**
 * Matches a GraphQL query request by operation name.
 * @param request - The Playwright request
 * @param operationName - The operation name to check for
 * @returns True if the request targets the GraphQL endpoint with the specified operation name
 */
export const isGraphQLQuery = (
  request: Request,
  operationName: string,
): boolean =>
  request.url().endsWith("/graphql/query") &&
  hasOperationName(request.postDataJSON(), operationName);
