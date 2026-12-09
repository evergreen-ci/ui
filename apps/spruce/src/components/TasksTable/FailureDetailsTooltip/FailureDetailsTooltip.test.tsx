import { fireEvent, render, screen } from "@evg-ui/lib/test_utils";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { FailureDetailsTooltip } from ".";

describe("failureDetailsTooltip", () => {
  it("should show the failing step location and command", async () => {
    renderAndHover({
      details: {
        failingCommand:
          "'shell.exec' ('run tests') (step 4 of 12) in block 'main'",
      },
      status: TaskStatus.Failed,
    });
    expect(await findTooltip()).toHaveTextContent(
      "step 4 of 12 · block 'main''shell.exec' ('run tests')",
    );
  });

  it("should use the description when the failing command is empty", async () => {
    renderAndHover({
      details: {
        description: "'shell.exec' in function 'yarn-test' (step 1 of 1)",
        failingCommand: "",
      },
      status: TaskStatus.Failed,
    });
    expect(await findTooltip()).toHaveTextContent(
      "step 1 of 1'shell.exec' in function 'yarn-test'",
    );
  });

  it("should show the system failure reason instead of the failing step", async () => {
    renderAndHover({
      details: {
        failingCommand: "'shell.exec' (step 4 of 12)",
        systemFailureReason: "host was terminated",
      },
      status: TaskStatus.SystemFailed,
    });
    expect(await findTooltip()).toHaveTextContent("host was terminated");
  });

  it("should show only the location when the command name is empty", async () => {
    renderAndHover({
      details: { failingCommand: " (step 3 of 5)" },
      status: TaskStatus.Failed,
    });
    const tooltip = await findTooltip();
    expect(tooltip).toHaveTextContent("step 3 of 5");
    expect(tooltip.querySelector("code")).not.toBeInTheDocument();
  });

  it("should say the step is not recorded for a failed task without details", async () => {
    renderAndHover({ details: null, status: TaskStatus.Failed });
    expect(await findTooltip()).toHaveTextContent("Failing step not recorded");
  });

  it("should summarize failed execution tasks for a display task", async () => {
    renderAndHover({
      details: { failingCommand: "'shell.exec' (step 1 of 2)" },
      executionTaskStatuses: [
        TaskStatus.Failed,
        TaskStatus.Succeeded,
        TaskStatus.TaskTimedOut,
      ],
      status: TaskStatus.Failed,
    });
    expect(await findTooltip()).toHaveTextContent(
      "2 of 3 execution tasks failed",
    );
  });

  it("should use the singular for a display task with one execution task", async () => {
    renderAndHover({
      details: null,
      executionTaskStatuses: [TaskStatus.Failed],
      status: TaskStatus.Failed,
    });
    expect(await findTooltip()).toHaveTextContent(
      "1 of 1 execution task failed",
    );
  });

  it("should not show a tooltip for a display task without execution tasks", async () => {
    renderAndHover({
      details: null,
      executionTaskStatuses: [],
      status: TaskStatus.Failed,
    });
    await expectNoTooltip();
  });

  it("should not show a tooltip for a running display task with a failed execution task", async () => {
    renderAndHover({
      details: null,
      executionTaskStatuses: [TaskStatus.Failed, TaskStatus.Started],
      status: TaskStatus.Started,
    });
    await expectNoTooltip();
  });

  it("should not show a tooltip for a successful task with leftover failure details", async () => {
    renderAndHover({
      details: { systemFailureReason: "host was terminated" },
      status: TaskStatus.Succeeded,
    });
    await expectNoTooltip();
  });
});

const renderAndHover = (
  props: Omit<React.ComponentProps<typeof FailureDetailsTooltip>, "children">,
) => {
  render(
    <FailureDetailsTooltip {...props}>
      <span data-testid="badge">badge</span>
    </FailureDetailsTooltip>,
  );
  // jsdom ignores hover until a pointer has moved.
  fireEvent.pointerMove(document.body);
  fireEvent.pointerEnter(screen.getByTestId("badge"));
};

const findTooltip = () =>
  screen.findByTestId("failure-details-tooltip", {}, { timeout: 3000 });

// Wait past the tooltip's open delay before asserting it never appeared.
const expectNoTooltip = () =>
  expect(
    screen.findByTestId("failure-details-tooltip", {}, { timeout: 1000 }),
  ).rejects.toThrow();
