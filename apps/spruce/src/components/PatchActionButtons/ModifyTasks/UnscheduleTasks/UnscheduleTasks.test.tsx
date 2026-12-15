import { GraphQLError } from "graphql";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  UnscheduleTasksByFilterMutation,
  UnscheduleTasksByFilterMutationVariables,
  UnscheduleTasksByIdsMutation,
  UnscheduleTasksByIdsMutationVariables,
} from "gql/generated/types";
import {
  UNSCHEDULE_TASKS_BY_FILTER,
  UNSCHEDULE_TASKS_BY_IDS,
} from "gql/mutations";
import { SelectedMode, SelectionState } from "pages/version/TaskSelection";
import { UnscheduleTasks } from ".";

const versionId = "version";

const makeTask = (id: string) => ({
  id,
  buildVariant: "ubuntu",
  buildVariantDisplayName: "Ubuntu",
  canSchedule: true,
  canUnschedule: false,
  displayName: id,
  displayStatus: "unscheduled",
  execution: 0,
  revision: "abc123",
  status: "unscheduled",
});

const unscheduleTasksByIdsMock = (
  variables: UnscheduleTasksByIdsMutationVariables,
  result: UnscheduleTasksByIdsMutation["unscheduleTasksByIds"],
): ApolloMock<
  UnscheduleTasksByIdsMutation,
  UnscheduleTasksByIdsMutationVariables
> => ({
  request: { query: UNSCHEDULE_TASKS_BY_IDS, variables },
  result: { data: { unscheduleTasksByIds: result } },
});

const unscheduleTasksByFilterMock = (
  variables: UnscheduleTasksByFilterMutationVariables,
  result: UnscheduleTasksByFilterMutation["unscheduleTasksByFilter"],
): ApolloMock<
  UnscheduleTasksByFilterMutation,
  UnscheduleTasksByFilterMutationVariables
> => ({
  request: { query: UNSCHEDULE_TASKS_BY_FILTER, variables },
  result: { data: { unscheduleTasksByFilter: result } },
});

interface RenderOptions {
  mocks?: ApolloMock<unknown, unknown>[];
  taskSelection: SelectionState | null;
}

const renderUnscheduleTasks = ({
  mocks = [],
  taskSelection,
}: RenderOptions) => {
  const onSubmit = vi.fn();
  const selectTasks = vi.fn();
  const openErrorModal = vi.fn();
  const setOpen = vi.fn();
  const setTaskErrors = vi.fn();
  const { Component, dispatchToast } = RenderFakeToastContext(
    <MockedProvider mocks={mocks}>
      <UnscheduleTasks
        onSubmit={onSubmit}
        open
        openErrorModal={openErrorModal}
        refEl={{ current: document.body }}
        selectTasks={selectTasks}
        setOpen={setOpen}
        setTaskErrors={setTaskErrors}
        taskSelection={taskSelection}
        versionId={versionId}
      />
    </MockedProvider>,
  );
  render(<Component />);
  return { dispatchToast, onSubmit, selectTasks, setTaskErrors };
};

describe("unscheduleTasks", () => {
  it("checks the abort option by default", () => {
    renderUnscheduleTasks({ taskSelection: null });
    expect(
      screen.getByRole("checkbox", {
        name: "Abort tasks that have already started",
      }),
    ).toBeChecked();
  });

  it("does nothing beyond submitting when there is no selection", async () => {
    const user = userEvent.setup();
    const { dispatchToast, onSubmit, selectTasks } = renderUnscheduleTasks({
      taskSelection: null,
    });
    await user.click(screen.getByTestId("popconfirm-confirm-button"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(dispatchToast.success).not.toHaveBeenCalled();
    expect(dispatchToast.warning).not.toHaveBeenCalled();
    expect(dispatchToast.error).not.toHaveBeenCalled();
    expect(selectTasks).not.toHaveBeenCalled();
  });

  describe("when tasks are selected individually", () => {
    const taskSelection: SelectionState = {
      mode: SelectedMode.Include,
      taskIds: new Set(["task-1", "task-2"]),
    };

    it("unschedules and aborts the selected tasks and clears the selection", async () => {
      const user = userEvent.setup();
      const { dispatchToast, onSubmit, selectTasks } = renderUnscheduleTasks({
        mocks: [
          unscheduleTasksByIdsMock(
            { taskIds: ["task-1", "task-2"], abort: true },
            {
              modifiedTasks: [makeTask("task-1"), makeTask("task-2")],
              taskErrors: [],
            },
          ),
        ],
        taskSelection,
      });
      await user.click(screen.getByTestId("popconfirm-confirm-button"));
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith(
          "Unscheduled and aborted 2 tasks",
        );
      });
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(dispatchToast.warning).not.toHaveBeenCalled();
      expect(selectTasks).toHaveBeenCalledExactlyOnceWith([]);
    });

    it("does not abort running tasks when the abort option is unchecked", async () => {
      const user = userEvent.setup();
      const { dispatchToast } = renderUnscheduleTasks({
        mocks: [
          unscheduleTasksByIdsMock(
            { taskIds: ["task-1", "task-2"], abort: false },
            {
              modifiedTasks: [makeTask("task-1"), makeTask("task-2")],
              taskErrors: [],
            },
          ),
        ],
        taskSelection,
      });
      await user.click(
        screen.getByRole("checkbox", {
          name: "Abort tasks that have already started",
        }),
      );
      await user.click(screen.getByTestId("popconfirm-confirm-button"));
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith(
          "Unscheduled 2 tasks",
        );
      });
    });

    it("warns about tasks that could not be unscheduled and reselects them", async () => {
      const user = userEvent.setup();
      const { dispatchToast, selectTasks, setTaskErrors } =
        renderUnscheduleTasks({
          mocks: [
            unscheduleTasksByIdsMock(
              { taskIds: ["task-1", "task-2"], abort: true },
              {
                modifiedTasks: [makeTask("task-1")],
                taskErrors: [{ taskId: "task-2", reason: "already finished" }],
              },
            ),
          ],
          taskSelection,
        });
      await user.click(screen.getByTestId("popconfirm-confirm-button"));
      await waitFor(() => {
        expect(dispatchToast.warning).toHaveBeenCalledTimes(1);
      });
      expect(selectTasks).toHaveBeenCalledWith(["task-2"]);
      expect(setTaskErrors).toHaveBeenCalledWith([
        { taskId: "task-2", reason: "already finished" },
      ]);
      expect(dispatchToast.success).toHaveBeenCalledWith(
        "Unscheduled and aborted 1 task",
      );
    });

    it("shows an error toast when the mutation fails", async () => {
      const user = userEvent.setup();
      const { dispatchToast } = renderUnscheduleTasks({
        mocks: [
          {
            request: {
              query: UNSCHEDULE_TASKS_BY_IDS,
              variables: { taskIds: ["task-1", "task-2"], abort: true },
            },
            result: { errors: [new GraphQLError("something went wrong")] },
          },
        ],
        taskSelection,
      });
      await user.click(screen.getByTestId("popconfirm-confirm-button"));
      await waitFor(() => {
        expect(dispatchToast.error).toHaveBeenCalledWith(
          "Unable to unschedule and abort tasks: something went wrong",
        );
      });
      expect(dispatchToast.success).not.toHaveBeenCalled();
    });
  });

  describe("when all matching tasks are selected", () => {
    const taskSelection: SelectionState = {
      mode: SelectedMode.All,
      excludedIds: new Set(["task-3"]),
      filter: { statuses: ["failed"], variant: "ubuntu" },
      totalCount: 10,
    };

    it("unschedules by filter, excluding deselected tasks, and clears the selection", async () => {
      const user = userEvent.setup();
      const { dispatchToast, selectTasks } = renderUnscheduleTasks({
        mocks: [
          unscheduleTasksByFilterMock(
            {
              abort: true,
              versionId,
              filter: {
                excludeTaskIds: ["task-3"],
                statuses: ["failed"],
                variant: "ubuntu",
              },
            },
            {
              modifiedTasks: [makeTask("task-1"), makeTask("task-2")],
              taskErrors: [],
            },
          ),
        ],
        taskSelection,
      });
      await user.click(screen.getByTestId("popconfirm-confirm-button"));
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith(
          "Unscheduled and aborted 2 tasks",
        );
      });
      expect(selectTasks).toHaveBeenCalledExactlyOnceWith([]);
    });
  });
});
