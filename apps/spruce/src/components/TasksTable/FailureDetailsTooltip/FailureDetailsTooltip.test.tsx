import {
  MockedProvider,
  MockedResponse,
  render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import { TaskStatus } from "@evg-ui/lib/types/task";
import {
  TaskFailureDetailsQuery,
  TaskFailureDetailsQueryVariables,
} from "gql/generated/types";
import { TASK_FAILURE_DETAILS } from "gql/queries";
import { FailureDetailsTooltip } from ".";

describe("failureDetailsTooltip", () => {
  it("should show the failing step location and command", async () => {
    await renderAndHover(TaskStatus.Failed, [
      makeMock({
        details: {
          failingCommand:
            "'shell.exec' ('run tests') (step 4 of 12) in block 'main'",
        },
      }),
    ]);
    expect(await findTooltip()).toHaveTextContent(
      "step 4 of 12 · block 'main''shell.exec' ('run tests')",
    );
  });

  it("should use the description when the failing command is empty", async () => {
    await renderAndHover(TaskStatus.Failed, [
      makeMock({
        details: {
          description: "'shell.exec' in function 'yarn-test' (step 1 of 1)",
          failingCommand: "",
        },
      }),
    ]);
    expect(await findTooltip()).toHaveTextContent(
      "step 1 of 1'shell.exec' in function 'yarn-test'",
    );
  });

  it("should show the system failure reason instead of the failing step", async () => {
    await renderAndHover(TaskStatus.SystemFailed, [
      makeMock({
        details: {
          failingCommand: "'shell.exec' (step 4 of 12)",
          systemFailureReason: "host was terminated",
        },
      }),
    ]);
    expect(await findTooltip()).toHaveTextContent("host was terminated");
  });

  it("should show only the location when the command name is empty", async () => {
    await renderAndHover(TaskStatus.Failed, [
      makeMock({ details: { failingCommand: " (step 3 of 5)" } }),
    ]);
    const tooltip = await findTooltip();
    expect(tooltip).toHaveTextContent("step 3 of 5");
    expect(tooltip.querySelector("code")).not.toBeInTheDocument();
  });

  it("should say the step is not recorded for a failed task without details", async () => {
    await renderAndHover(TaskStatus.Failed, [makeMock({ details: null })]);
    expect(await findTooltip()).toHaveTextContent("Failing step not recorded");
  });

  it("should summarize failed execution tasks for a display task", async () => {
    await renderAndHover(TaskStatus.Failed, [
      makeMock({
        displayOnly: true,
        executionTasksFull: makeExecutionTasks([
          TaskStatus.Failed,
          TaskStatus.Succeeded,
          TaskStatus.TaskTimedOut,
        ]),
      }),
    ]);
    expect(await findTooltip()).toHaveTextContent(
      "2 of 3 execution tasks failed",
    );
  });

  it("should use the singular for a display task with one execution task", async () => {
    await renderAndHover(TaskStatus.Failed, [
      makeMock({
        displayOnly: true,
        executionTasksFull: makeExecutionTasks([TaskStatus.Failed]),
      }),
    ]);
    expect(await findTooltip()).toHaveTextContent(
      "1 of 1 execution task failed",
    );
  });

  it("should show an error when the details cannot be loaded", async () => {
    await renderAndHover(TaskStatus.Failed, [
      { request: makeMock({}).request, error: new Error("network error") },
    ]);
    expect(await findTooltip()).toHaveTextContent(
      "Unable to load failure details",
    );
  });

  it("should not fetch details or show a tooltip for a successful task", async () => {
    const { request } = makeMock({});
    const resultFn = vi.fn(() => ({ data: { task: null } }));
    await renderAndHover(TaskStatus.Succeeded, [{ request, result: resultFn }]);
    await expectNoTooltip();
    expect(resultFn).not.toHaveBeenCalled();
  });
});

const taskId = "task_id";

const makeMock = (
  task: Partial<NonNullable<TaskFailureDetailsQuery["task"]>>,
): ApolloMock<TaskFailureDetailsQuery, TaskFailureDetailsQueryVariables> => ({
  request: {
    query: TASK_FAILURE_DETAILS,
    variables: { taskId, execution: 0 },
  },
  result: {
    data: {
      task: {
        __typename: "Task",
        id: taskId,
        details: null,
        displayOnly: false,
        execution: 0,
        executionTasksFull: null,
        ...task,
        // Fill in every selected field so Apollo does not warn about missing fields.
        ...(task.details && {
          details: {
            description: null,
            failingCommand: null,
            systemFailureReason: null,
            ...task.details,
          },
        }),
      },
    },
  },
});

const makeExecutionTasks = (statuses: TaskStatus[]) =>
  statuses.map((displayStatus, i) => ({
    __typename: "Task" as const,
    id: `execution_task_${i}`,
    displayStatus,
    execution: 0,
  }));

const renderAndHover = async (status: TaskStatus, mocks: MockedResponse[]) => {
  const user = userEvent.setup();
  render(
    <MockedProvider mocks={mocks}>
      <FailureDetailsTooltip execution={0} status={status} taskId={taskId}>
        <span data-testid="badge">badge</span>
      </FailureDetailsTooltip>
    </MockedProvider>,
  );
  // react-aria ignores hover until a pointer has moved.
  await user.hover(document.body);
  await user.hover(screen.getByTestId("badge"));
};

// Waits for the query to resolve, not just the loading state.
const findTooltip = async () => {
  const tooltip = await screen.findByTestId(
    "failure-details-tooltip",
    {},
    { timeout: 3000 },
  );
  await waitFor(() => expect(tooltip).not.toHaveTextContent("Loading…"));
  return tooltip;
};

// Wait past the tooltip's open delay before asserting it never appeared.
const expectNoTooltip = () =>
  expect(
    screen.findByTestId("failure-details-tooltip", {}, { timeout: 1000 }),
  ).rejects.toThrow();
