import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch,
  screen,
} from "@evg-ui/lib/test_utils";
import { taskQuery } from "gql/mocks/taskData";
import { ActionButtons } from ".";

const renderButtons = (enabled: boolean) => {
  const task = {
    ...taskQuery.task!,
    canRestart: true,
    canSchedule: true,
    project: { ...taskQuery.task!.project!, enabled },
  };
  const { Component } = RenderFakeToastContext(
    <MockedProvider>
      <ActionButtons
        isDisplayTask={false}
        isExecutionTask={false}
        task={task}
      />
    </MockedProvider>,
  );
  renderWithRouterMatch(<Component />);
};

describe("task action buttons", () => {
  it("enables scheduling and restarting when the project is enabled", () => {
    renderButtons(true);
    expect(screen.getByTestId("schedule-task")).toBeEnabled();
    expect(screen.getByTestId("restart-task")).toBeEnabled();
  });

  it("disables scheduling and restarting when the project is disabled", () => {
    renderButtons(false);
    expect(screen.getByTestId("schedule-task")).toBeDisabled();
    expect(screen.getByTestId("restart-task")).toBeDisabled();
  });
});
