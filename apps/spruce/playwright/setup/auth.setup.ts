import { test as setup } from "@playwright/test";
import { users } from "@evg-ui/playwright-config/constants";
import {
  SEEN_GITHUB_NAV_GUIDE_CUE,
  SEEN_TASK_HISTORY_ONBOARDING_TUTORIAL,
  SEEN_TEST_SELECTION_GUIDE_CUE,
  SEEN_WATERFALL_ONBOARDING_TUTORIAL,
  SLACK_NOTIFICATION_BANNER,
} from "constants/cookies";

const bannerCookie = "This is an important notification";

const dismissalCookies = [
  { name: bannerCookie, value: "true", domain: "localhost", path: "/" },
  {
    name: SLACK_NOTIFICATION_BANNER,
    value: "true",
    domain: "localhost",
    path: "/",
  },
  {
    name: SEEN_WATERFALL_ONBOARDING_TUTORIAL,
    value: "true",
    domain: "localhost",
    path: "/",
  },
  {
    name: SEEN_TASK_HISTORY_ONBOARDING_TUTORIAL,
    value: "true",
    domain: "localhost",
    path: "/",
  },
  {
    name: SEEN_TEST_SELECTION_GUIDE_CUE,
    value: "true",
    domain: "localhost",
    path: "/",
  },
  {
    name: SEEN_GITHUB_NAV_GUIDE_CUE,
    value: "true",
    domain: "localhost",
    path: "/",
  },
];

setup("authenticate as admin", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username", { exact: true }).fill(users.admin.username);
  await page.getByLabel("Password", { exact: true }).fill(users.admin.password);
  await page.getByTestId("login-submit").click();
  await page.waitForURL("/user/admin/patches");
  await page.context().addCookies(dismissalCookies);
  await page.context().storageState({ path: "playwright/.auth/admin.json" });
});

setup("authenticate as privileged", async ({ page }) => {
  await page.goto("/login");
  await page
    .getByLabel("Username", { exact: true })
    .fill(users.privileged.username);
  await page
    .getByLabel("Password", { exact: true })
    .fill(users.privileged.password);
  await page.getByTestId("login-submit").click();
  await page.waitForURL("/user/privileged/patches");
  await page.context().addCookies(dismissalCookies);
  await page
    .context()
    .storageState({ path: "playwright/.auth/privileged.json" });
});

setup("authenticate as regular", async ({ page }) => {
  await page.goto("/login");
  await page
    .getByLabel("Username", { exact: true })
    .fill(users.regular.username);
  await page
    .getByLabel("Password", { exact: true })
    .fill(users.regular.password);
  await page.getByTestId("login-submit").click();
  await page.waitForURL("/user/regular/patches");
  await page.context().addCookies(dismissalCookies);
  await page.context().storageState({ path: "playwright/.auth/regular.json" });
});
