import {
  MockedProvider,
  render,
  screen,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { LogTypes } from "constants/enums";
import { ExecutionPlatform } from "gql/generated/types";
import { evergreenTaskMock } from "test_data/task";
import { EvergreenTaskSubHeader } from "./EvergreenTaskSubHeader";

describe("evergreen task subheader", () => {
  it("should only render task status for evergreen test log", async () => {
    render(
      <MockedProvider mocks={[evergreenTaskMock]}>
        <EvergreenTaskSubHeader
          execution={0}
          logType={LogTypes.EVERGREEN_TEST_LOGS}
          taskID="spruce_ubuntu1604_check_codegen_d54e2c6ede60e004c48d3c4d996c59579c7bbd1f_22_03_02_15_41_35"
          testID="JustAFakeTestInALonelyWorld"
        />
      </MockedProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("spruce")).toBeInTheDocument();
    });
    const taskLink = screen.getByRole("link", { name: "check_codegen Failed" });
    expect(taskLink).toHaveAttribute("target", "_blank");
    expect(taskLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByTestId("task-status-badge")).toHaveTextContent("Failed");
    // JustAFakeTestInALonelyWorld test should not be in the document
    expect(screen.queryByText("JustAFakeTestInALonelyWorld")).toBeNull();
    expect(screen.queryByText("test-status-badge")).toBeNull();
  });

  it("does not render a Container badge for a task that ran on a host", async () => {
    render(
      <MockedProvider mocks={[evergreenTaskMock]}>
        <EvergreenTaskSubHeader
          execution={0}
          taskID="spruce_ubuntu1604_check_codegen_d54e2c6ede60e004c48d3c4d996c59579c7bbd1f_22_03_02_15_41_35"
        />
      </MockedProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("check_codegen")).toBeInTheDocument();
    });
    expect(
      screen.queryByTestId("task-execution-platform-badge"),
    ).not.toBeInTheDocument();
  });

  it("renders a Container badge for a task that ran in a container", async () => {
    const { data } = evergreenTaskMock.result!;
    const containerTaskMock = {
      ...evergreenTaskMock,
      request: {
        ...evergreenTaskMock.request,
        variables: {
          ...evergreenTaskMock.request.variables,
          taskId: "a-container-task-id",
        },
      },
      result: {
        ...evergreenTaskMock.result,
        data: {
          ...data,
          task: {
            ...data!.task,
            executionPlatform: ExecutionPlatform.Container,
            id: "a-container-task-id",
          },
        },
      },
    };
    render(
      <MockedProvider mocks={[containerTaskMock]}>
        <EvergreenTaskSubHeader execution={0} taskID="a-container-task-id" />
      </MockedProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText("check_codegen")).toBeInTheDocument();
    });
    expect(
      screen.getByTestId("task-execution-platform-badge"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("task-execution-platform-badge"),
    ).toHaveTextContent("Container");
  });
});
