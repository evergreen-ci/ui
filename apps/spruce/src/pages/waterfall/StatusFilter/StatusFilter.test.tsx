import {
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { TaskStatusUmbrella } from "@evg-ui/lib/types/task";
import { StatusFilter } from ".";

describe("statusFilter", () => {
  it("summarizes statuses from the url in the field", async () => {
    render(<StatusFilter />, {
      route: "/project/evergreen/waterfall?statuses=failed",
      path: "/project/:projectId/waterfall",
    });
    expect(await screen.findByPlaceholderText("Failed")).toBeVisible();
  });

  it("writes the selected statuses to the url", async () => {
    const user = userEvent.setup();
    const { router } = render(<StatusFilter />, {
      route: "/project/evergreen/waterfall",
      path: "/project/:projectId/waterfall",
    });
    await user.click(screen.getByPlaceholderText("All"));
    await user.click(await screen.findByTestId("failed-option"));
    await waitFor(() => {
      expect(router.state.location.search).toBe("?statuses=failed");
    });
  });

  it("selects every child when an unchecked group checkbox is selected", async () => {
    const user = userEvent.setup();
    const { router } = render(<StatusFilter />, {
      route: "/project/evergreen/waterfall",
      path: "/project/:projectId/waterfall",
    });

    await user.click(await screen.findByPlaceholderText("All"));
    const failedGroupCheckbox = screen.getByTestId(
      `${TaskStatusUmbrella.Failed}-group-checkbox`,
    );
    expect(failedGroupCheckbox).not.toBeChecked();
    expect(failedGroupCheckbox).not.toBePartiallyChecked();

    await user.click(failedGroupCheckbox);

    ["failed", "test-timed-out", "task-timed-out", "known-issue"].forEach(
      (status) => {
        expect(screen.getByTestId(`${status}-option`)).toHaveAttribute(
          "aria-selected",
          "true",
        );
      },
    );
    await waitFor(() => {
      expect(router.state.location.search).toBe(
        "?statuses=failed,test-timed-out,task-timed-out,known-issue",
      );
    });
  });

  it("clears a selected group without clearing statuses from other groups", async () => {
    const user = userEvent.setup();
    const { router } = render(<StatusFilter />, {
      route:
        "/project/evergreen/waterfall?statuses=failed,test-timed-out,task-timed-out,known-issue,started",
      path: "/project/:projectId/waterfall",
    });

    await user.click(await screen.findByPlaceholderText(/Running/));
    await user.click(
      screen.getByTestId(`${TaskStatusUmbrella.Failed}-group-checkbox`),
    );

    await waitFor(() => {
      expect(router.state.location.search).toBe("?statuses=started");
    });
  });

  it("marks a status group indeterminate when only some of its statuses are selected", async () => {
    const user = userEvent.setup();
    render(<StatusFilter />, {
      route: "/project/evergreen/waterfall?statuses=failed",
      path: "/project/:projectId/waterfall",
    });

    await user.click(await screen.findByPlaceholderText("Failed"));

    const groupCheckbox = screen.getByTestId(
      `${TaskStatusUmbrella.Failed}-group-checkbox`,
    );
    expect(groupCheckbox).toHaveAttribute("data-indeterminate", "true");
  });

  it("selects the entire group when its indeterminate checkbox is selected", async () => {
    const user = userEvent.setup();
    const { router } = render(<StatusFilter />, {
      route: "/project/evergreen/waterfall?statuses=failed",
      path: "/project/:projectId/waterfall",
    });

    await user.click(await screen.findByPlaceholderText("Failed"));
    await user.click(
      screen.getByTestId(`${TaskStatusUmbrella.Failed}-group-checkbox`),
    );

    ["failed", "test-timed-out", "task-timed-out", "known-issue"].forEach(
      (status) => {
        expect(screen.getByTestId(`${status}-option`)).toHaveAttribute(
          "aria-selected",
          "true",
        );
      },
    );

    await waitFor(() => {
      expect(router.state.location.search).toBe(
        "?statuses=failed,test-timed-out,task-timed-out,known-issue",
      );
    });
  });
});
