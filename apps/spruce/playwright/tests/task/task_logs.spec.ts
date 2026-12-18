import { expect, test } from "../../fixtures";

test.describe("task logs", () => {
  const LOGS_ROUTE =
    "/task/evergreen_ubuntu1604_test_model_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48/logs";

  const taskLogsButton = { name: "Task Logs" };
  const agentLogsButton = { name: "Agent Logs" };
  const systemLogsButton = { name: "System Logs" };
  const eventLogsButton = { name: "Event Logs" };
  const allLogsButton = { name: "Combined" };

  test.beforeEach(async ({ page }) => {
    await page.goto(LOGS_ROUTE);
  });

  test("Should default to the task logs page when logtype is not indicated in URL query param", async ({
    page,
  }) => {
    await expect(page.getByRole("radio", taskLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Should display 'No logs' and disable Parsley, HTML and Raw buttons when no logs are found.", async ({
    page,
  }) => {
    await expect(
      page.getByTestId("no-logs").getByText("No logs"),
    ).toBeVisible();
    await expect(page.getByTestId("parsley-log-btn")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await expect(page.getByTestId("html-log-btn")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await expect(page.getByTestId("raw-log-btn")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  test("Should link to Parsley, HTML and Raw version of logs", async ({
    page,
  }) => {
    await page.getByRole("radio", systemLogsButton).click();
    await expect(page.getByRole("radio", systemLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );

    const htmlLogBtn = page.getByTestId("html-log-btn");
    await expect(htmlLogBtn).toHaveAttribute("href");
    const htmlHref = await htmlLogBtn.getAttribute("href");
    expect(htmlHref).toContain(
      "task/evergreen_ubuntu1604_test_model_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48/html-log?execution=0&origin=system",
    );

    const rawLogBtn = page.getByTestId("raw-log-btn");
    await expect(rawLogBtn).toHaveAttribute("href");
    const rawHref = await rawLogBtn.getAttribute("href");
    expect(rawHref).toContain(
      "/task_log_raw/evergreen_ubuntu1604_test_model_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_5e4ff3abe3c3317e352062e4_20_02_21_15_13_48/0?type=S&text=true",
    );
  });

  test("Event logs should not have an HTML button, Raw button, or Parsley button", async ({
    page,
  }) => {
    await page.getByRole("radio", eventLogsButton).click();
    await expect(page.getByRole("radio", eventLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page.getByTestId("html-log-btn")).toBeHidden();
    await expect(page.getByTestId("raw-log-btn")).toBeHidden();
    await expect(page.getByTestId("parsley-log-btn")).toBeHidden();
  });

  test("Should update logtype query param to agent after checking agent radio button", async ({
    page,
  }) => {
    await page.getByRole("radio", agentLogsButton).click();
    await expect(page.getByRole("radio", agentLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page).toHaveURL(new RegExp(LOGS_ROUTE));
    await expect(page).toHaveURL(/logtype=agent/);
  });

  test("Should update logtype query param to event after checking event radio button", async ({
    page,
  }) => {
    await page.getByRole("radio", eventLogsButton).click();
    await expect(page.getByRole("radio", eventLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page).toHaveURL(new RegExp(LOGS_ROUTE));
    await expect(page).toHaveURL(/logtype=event/);
  });

  test("Should update logtype query param to system after checking system radio button", async ({
    page,
  }) => {
    await page.getByRole("radio", systemLogsButton).click();
    await expect(page.getByRole("radio", systemLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page).toHaveURL(new RegExp(LOGS_ROUTE));
    await expect(page).toHaveURL(/logtype=system/);
  });

  test("Should update logtype query param to all after checking all radio button", async ({
    page,
  }) => {
    await page.getByRole("radio", allLogsButton).click();
    await expect(page.getByRole("radio", allLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page).toHaveURL(new RegExp(LOGS_ROUTE));
    await expect(page).toHaveURL(/logtype=all/);
  });

  test("Should initially load with task log radio checked when logtype query param is task", async ({
    page,
  }) => {
    await page.goto(`${LOGS_ROUTE}?logtype=task`);
    await expect(page.getByRole("radio", taskLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Should initially load with task log radio checked as default when logtype query param is not a valid log type", async ({
    page,
  }) => {
    await page.goto(`${LOGS_ROUTE}?logtype=soeiantsrein`);
    await expect(page.getByRole("radio", taskLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Should initially load with agent log radio checked when logtype query param is agent", async ({
    page,
  }) => {
    await page.goto(`${LOGS_ROUTE}?logtype=agent`);
    await expect(page.getByRole("radio", agentLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Should initially load with system log radio checked when logtype query param is system", async ({
    page,
  }) => {
    await page.goto(`${LOGS_ROUTE}?logtype=system`);
    await expect(page.getByRole("radio", systemLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Should initially load with event log radio checked when logtype query param is event", async ({
    page,
  }) => {
    await page.goto(`${LOGS_ROUTE}?logtype=event`);
    await expect(page.getByRole("radio", eventLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("Should initially load with all log radio checked when logtype query param is all", async ({
    page,
  }) => {
    await page.goto(`${LOGS_ROUTE}?logtype=all`);
    await expect(page.getByRole("radio", allLogsButton)).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
});

test.describe("HTML log viewer", () => {
  const taskPageURL =
    "/task/spruce_ubuntu1604_test_2c9056df66d42fb1908d52eed096750a91f1f089_22_03_02_16_45_12/logs";
  const taskLogURL =
    "/task/spruce_ubuntu1604_test_2c9056df66d42fb1908d52eed096750a91f1f089_22_03_02_16_45_12/html-log?execution=0&origin=task";

  test("loads a HTML log page on click", async ({ page }) => {
    await page.goto(taskPageURL);
    await expect(page.getByTestId("html-log-btn")).toBeVisible();
    await expect(page.getByTestId("html-log-btn")).toBeEnabled();
    await page.getByTestId("html-log-btn").click();
    await expect(page.getByText("Task logger initialized")).toBeVisible();
    await expect(page).toHaveURL(new RegExp(taskLogURL.replace("?", "\\?")));
  });

  test("scrolls to the selected line when opening an HTML log", async ({
    page,
  }) => {
    await page.goto(`${taskLogURL}#L292`);

    await expect(
      page.getByText(
        "[2022/03/02 17:05:20.558] Putting spruce/build/source_map.html into mciuploads",
      ),
    ).toBeVisible();
  });
});
