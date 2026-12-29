import { DocumentNode, GraphQLError } from "graphql";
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
  SCHEDULE_TASKS_BY_FILTER,
  SCHEDULE_TASKS_BY_IDS,
  UNSCHEDULE_TASKS_BY_FILTER,
  UNSCHEDULE_TASKS_BY_IDS,
} from "gql/mutations";
import {
  SelectedMode,
  SelectionState,
  useTaskSelectionContext,
} from "pages/version/TaskSelection";
import { ModifyTasks } from ".";

vi.mock("pages/version/TaskSelection", async () => ({
  ...(await vi.importActual("pages/version/TaskSelection")),
  useTaskSelectionContext: vi.fn(),
}));

const versionId = "version";

const includeSelection: SelectionState = {
  mode: SelectedMode.Include,
  taskIds: new Set(["task-1", "task-2"]),
};

const allSelection: SelectionState = {
  mode: SelectedMode.All,
  excludedIds: new Set(["task-3"]),
  filter: { statuses: ["failed"], variant: "ubuntu" },
  totalCount: 10,
};

const makeTask = (id: string) => ({
  id,
  buildVariant: "ubuntu",
  buildVariantDisplayName: "Ubuntu",
  canSchedule: true,
  canUnschedule: true,
  displayName: id,
  displayStatus: "will-run",
  execution: 0,
  revision: "abc123",
  status: "will-run",
});

const modifiedTasks = [makeTask("task-1"), makeTask("task-2")];

const bulkMock = (
  query: DocumentNode,
  field: string,
  variables: Record<string, unknown>,
  result: { modifiedTasks: unknown[]; taskErrors: unknown[] },
): ApolloMock<unknown, unknown> => ({
  request: { query, variables },
  result: { data: { [field]: result } },
});

const renderModifyTasks = (
  taskSelection: SelectionState,
  mocks: ApolloMock<unknown, unknown>[],
  isProjectDisabled = false,
) => {
  const selectTasks = vi.fn();
  vi.mocked(useTaskSelectionContext).mockReturnValue({
    clearSelection: vi.fn(),
    isSelected: vi.fn(),
    selectedCount: 2,
    selectTasks,
    taskSelection,
    toggleAll: vi.fn(),
    toggleRows: vi.fn(),
  });
  const { Component, dispatchToast } = RenderFakeToastContext(
    <MockedProvider mocks={mocks}>
      <ModifyTasks
        isProjectDisabled={isProjectDisabled}
        versionId={versionId}
      />
    </MockedProvider>,
  );
  render(<Component />);
  return { dispatchToast, selectTasks, user: userEvent.setup() };
};

const clickMenuItem = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await user.click(screen.getByTestId("modify-tasks"));
  await user.click(screen.getByRole("menuitem", { name }));
};

describe("modifyTasks", () => {
  describe("schedule", () => {
    it("schedules individually selected tasks by id and clears the selection", async () => {
      const { dispatchToast, selectTasks, user } = renderModifyTasks(
        includeSelection,
        [
          bulkMock(
            SCHEDULE_TASKS_BY_IDS,
            "scheduleTasksByIds",
            { taskIds: ["task-1", "task-2"] },
            { modifiedTasks, taskErrors: [] },
          ),
        ],
      );
      await clickMenuItem(user, "Schedule tasks");
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith("Scheduled 2 tasks");
      });
      expect(selectTasks).toHaveBeenCalledExactlyOnceWith([]);
    });

    it("schedules by filter, excluding deselected tasks, when all matching tasks are selected", async () => {
      const { dispatchToast, user } = renderModifyTasks(allSelection, [
        bulkMock(
          SCHEDULE_TASKS_BY_FILTER,
          "scheduleTasksByFilter",
          {
            versionId,
            filter: {
              excludeTaskIds: ["task-3"],
              statuses: ["failed"],
              variant: "ubuntu",
            },
          },
          { modifiedTasks, taskErrors: [] },
        ),
      ]);
      await clickMenuItem(user, "Schedule tasks");
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith("Scheduled 2 tasks");
      });
    });
  });

  it("disables scheduling, but not unscheduling, when the project is disabled", async () => {
    const { user } = renderModifyTasks(includeSelection, [], true);
    await user.click(screen.getByTestId("modify-tasks"));
    expect(
      screen.getByRole("menuitem", { name: "Schedule tasks" }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("menuitem", { name: "Unschedule tasks" }),
    ).not.toHaveAttribute("aria-disabled", "true");
  });

  describe("unschedule", () => {
    const confirmUnschedule = async (
      user: ReturnType<typeof userEvent.setup>,
    ) => {
      await clickMenuItem(user, "Unschedule tasks");
      await user.click(screen.getByTestId("popconfirm-confirm-button"));
    };

    it("unschedules and aborts by default", async () => {
      const { dispatchToast, user } = renderModifyTasks(includeSelection, [
        bulkMock(
          UNSCHEDULE_TASKS_BY_IDS,
          "unscheduleTasksByIds",
          { taskIds: ["task-1", "task-2"], abort: true },
          { modifiedTasks, taskErrors: [] },
        ),
      ]);
      await confirmUnschedule(user);
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith(
          "Unscheduled and aborted 2 tasks",
        );
      });
    });

    it("does not abort running tasks when the abort option is unchecked", async () => {
      const { dispatchToast, user } = renderModifyTasks(includeSelection, [
        bulkMock(
          UNSCHEDULE_TASKS_BY_IDS,
          "unscheduleTasksByIds",
          { taskIds: ["task-1", "task-2"], abort: false },
          { modifiedTasks, taskErrors: [] },
        ),
      ]);
      await clickMenuItem(user, "Unschedule tasks");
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

    it("unschedules by filter, excluding deselected tasks, when all matching tasks are selected", async () => {
      const { dispatchToast, user } = renderModifyTasks(allSelection, [
        bulkMock(
          UNSCHEDULE_TASKS_BY_FILTER,
          "unscheduleTasksByFilter",
          {
            abort: true,
            versionId,
            filter: {
              excludeTaskIds: ["task-3"],
              statuses: ["failed"],
              variant: "ubuntu",
            },
          },
          { modifiedTasks, taskErrors: [] },
        ),
      ]);
      await confirmUnschedule(user);
      await waitFor(() => {
        expect(dispatchToast.success).toHaveBeenCalledWith(
          "Unscheduled and aborted 2 tasks",
        );
      });
    });
  });

  describe("partial results and errors", () => {
    it("warns about tasks that could not be modified and keeps them selected", async () => {
      const { dispatchToast, selectTasks, user } = renderModifyTasks(
        includeSelection,
        [
          bulkMock(
            SCHEDULE_TASKS_BY_IDS,
            "scheduleTasksByIds",
            { taskIds: ["task-1", "task-2"] },
            {
              modifiedTasks: [makeTask("task-1")],
              taskErrors: [{ taskId: "task-2", reason: "already scheduled" }],
            },
          ),
        ],
      );
      await clickMenuItem(user, "Schedule tasks");
      await waitFor(() => {
        expect(dispatchToast.warning).toHaveBeenCalledTimes(1);
      });
      expect(dispatchToast.success).toHaveBeenCalledWith("Scheduled 1 task");
      expect(selectTasks).toHaveBeenCalledExactlyOnceWith(["task-2"]);
    });

    it("shows an error toast when the mutation fails", async () => {
      const { dispatchToast, user } = renderModifyTasks(includeSelection, [
        {
          request: {
            query: SCHEDULE_TASKS_BY_IDS,
            variables: { taskIds: ["task-1", "task-2"] },
          },
          result: { errors: [new GraphQLError("something went wrong")] },
        },
      ]);
      await clickMenuItem(user, "Schedule tasks");
      await waitFor(() => {
        expect(dispatchToast.error).toHaveBeenCalledWith(
          "Unable to schedule tasks: something went wrong",
        );
      });
      expect(dispatchToast.success).not.toHaveBeenCalled();
    });
  });
});
