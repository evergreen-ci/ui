import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch,
  screen,
} from "@evg-ui/lib/test_utils";
import { TaskOverviewPopupQuery } from "gql/generated/types";
import { ActionButtons } from "./ActionButtons";

const renderButtons = (enabled: boolean) => {
  const task: NonNullable<TaskOverviewPopupQuery["task"]> = {
    id: "task_id",
    buildVariant: "ubuntu",
    canRestart: true,
    displayName: "compile",
    displayStatus: "failed",
    distroId: "ubuntu1604-small",
    execution: 0,
    project: { id: "evergreen", enabled, hidden: false },
    requester: "gitter_request",
    status: "failed",
  };
  const { Component } = RenderFakeToastContext(
    <MockedProvider>
      <ActionButtons setOpen={vi.fn()} task={task} />
    </MockedProvider>,
  );
  renderWithRouterMatch(<Component />);
};

describe("task overview popup action buttons", () => {
  it("enables restarting a restartable task", () => {
    renderButtons(true);
    expect(screen.getByRole("button", { name: "Restart" })).toBeEnabled();
  });

  it("disables restarting when the project is disabled", () => {
    renderButtons(false);
    expect(screen.getByRole("button", { name: "Restart" })).toBeDisabled();
  });
});
