import { ViaProvider } from "@via-ds/components/provider";
import { toast } from "@via-ds/components/toast";
import { GraphQLError } from "graphql";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import { TaskStatus } from "@evg-ui/lib/types/task";
import {
  BuildVariantsWithChildrenQuery,
  BuildVariantsWithChildrenQueryVariables,
  RestartVersionsMutation,
  RestartVersionsMutationVariables,
} from "gql/generated/types";
import { getUserSettingsMock } from "gql/mocks/getSpruceConfig";
import { RESTART_VERSIONS } from "gql/mutations";
import { BUILD_VARIANTS_WITH_CHILDREN } from "gql/queries";
import { RestartPatch } from "./RestartPatch";

vi.mock("@via-ds/components/toast", () => ({
  toast: { success: vi.fn() },
}));

const patchId = "test-patch-id";
const refetchQueries = ["VersionTasks"];

describe("RestartPatch", () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockClear();
  });

  it("is disabled when the project is disabled", () => {
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[getUserSettingsMock]}>
        <RestartPatch
          isMergeQueuePatch={false}
          isProjectDisabled
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(<Component />);

    expect(screen.getByRole("button", { name: "Restart" })).toBeDisabled();
  });

  it("opens and dismisses the menu by keyboard", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[getUserSettingsMock]}>
        <RestartPatch
          isMergeQueuePatch={false}
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Restart" })).toHaveFocus();
    await user.tab();
    const trigger = screen.getByRole("button", {
      name: "More restart options",
    });
    expect(trigger).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    const item = await screen.findByRole("menuitem", {
      name: "Restart failed tasks",
    });
    expect(item).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(item).not.toBeInTheDocument();
    });
  });

  it("successfully restarts failed tasks by keyboard", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MockedProvider
        mocks={[
          buildVariantsQueryMock,
          restartVersionsMutationMock,
          getUserSettingsMock,
        ]}
      >
        <RestartPatch
          isMergeQueuePatch={false}
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );

    screen.getByRole("button", { name: "More restart options" }).focus();
    await user.keyboard("{ArrowDown}");
    const item = await screen.findByRole("menuitem", {
      name: "Restart failed tasks",
    });
    expect(item).toHaveFocus();
    await user.keyboard("{Enter}");

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
    expect(toast.success).toHaveBeenCalledWith(
      "Successfully restarted tasks!",
      expect.objectContaining({
        actionElement: expect.objectContaining({
          props: expect.objectContaining({ resourceId: patchId }),
        }),
      }),
    );
  });

  it("shows a warning when no failed tasks exist", async () => {
    const user = userEvent.setup();
    const { Component, dispatchToast } = RenderFakeToastContext(
      <MockedProvider
        mocks={[buildVariantsQueryMockNoFailedTasks, getUserSettingsMock]}
      >
        <RestartPatch
          isMergeQueuePatch={false}
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "More restart options" }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Restart failed tasks" }),
    );

    await waitFor(() => {
      expect(dispatchToast.warning).toHaveBeenCalledTimes(1);
    });
    expect(dispatchToast.warning).toHaveBeenCalledWith(
      "No failed tasks to restart.",
    );
  });

  it("shows an error when the query fails", async () => {
    const user = userEvent.setup();
    const { Component, dispatchToast } = RenderFakeToastContext(
      <MockedProvider
        mocks={[buildVariantsQueryErrorMock, getUserSettingsMock]}
      >
        <RestartPatch
          isMergeQueuePatch={false}
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "More restart options" }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Restart failed tasks" }),
    );

    await waitFor(() => {
      expect(dispatchToast.error).toHaveBeenCalledTimes(1);
    });
    expect(dispatchToast.error).toHaveBeenCalledWith(
      "Error loading task data: Failed to load tasks",
    );
  });

  it("shows an error when the mutation fails", async () => {
    const user = userEvent.setup();
    const { Component, dispatchToast } = RenderFakeToastContext(
      <MockedProvider
        mocks={[
          buildVariantsQueryMock,
          restartVersionsMutationErrorMock,
          getUserSettingsMock,
        ]}
      >
        <RestartPatch
          isMergeQueuePatch={false}
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "More restart options" }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Restart failed tasks" }),
    );

    await waitFor(() => {
      expect(dispatchToast.error).toHaveBeenCalledTimes(1);
    });
    expect(dispatchToast.error).toHaveBeenCalledWith(
      "Error while restarting tasks: 'Failed to restart tasks'",
    );
  });

  it("restarts failed tasks from child versions", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MockedProvider
        mocks={[
          buildVariantsQueryMockWithChildVersions,
          restartVersionsWithChildrenMutationMock,
          getUserSettingsMock,
        ]}
      >
        <RestartPatch
          isMergeQueuePatch={false}
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "More restart options" }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Restart failed tasks" }),
    );

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  it("disables both restart actions for merge queue patches and explains why", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[buildVariantsQueryMock, getUserSettingsMock]}>
        <RestartPatch
          disabled
          isMergeQueuePatch
          patchId={patchId}
          refetchQueries={refetchQueries}
        />
      </MockedProvider>,
    );
    renderWithRouterMatch(
      <ViaProvider>
        <Component />
      </ViaProvider>,
    );
    expect(screen.getByRole("button", { name: "Restart" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "More restart options" }),
    ).toBeDisabled();

    await user.tab();
    const group = screen.getByRole("group", { name: "Restart actions" });
    expect(group).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "GitHub merge queue patches cannot be restarted.",
    );
    expect(group).toHaveAccessibleDescription(
      "GitHub merge queue patches cannot be restarted.",
    );
  });
});

const buildVariantsQueryMock: ApolloMock<
  BuildVariantsWithChildrenQuery,
  BuildVariantsWithChildrenQueryVariables
> = {
  request: {
    query: BUILD_VARIANTS_WITH_CHILDREN,
    variables: {
      id: patchId,
      statuses: [
        TaskStatus.Failed,
        TaskStatus.SetupFailed,
        TaskStatus.SystemFailed,
        TaskStatus.TaskTimedOut,
        TaskStatus.TestTimedOut,
        TaskStatus.KnownIssue,
        TaskStatus.SystemUnresponsive,
        TaskStatus.SystemTimedOut,
        TaskStatus.Succeeded,
        TaskStatus.Aborted,
      ],
    },
  },
  result: {
    data: {
      version: {
        __typename: "Version",
        id: patchId,
        buildVariants: [
          {
            __typename: "GroupedBuildVariant",
            displayName: "Ubuntu 18.04",
            variant: "ubuntu1804",
            tasks: [
              {
                __typename: "Task",
                id: "task_1",
                displayName: "test-task-1",
                execution: 0,
                displayStatus: TaskStatus.Failed,
                baseStatus: TaskStatus.Succeeded,
              },
              {
                __typename: "Task",
                id: "task_2",
                displayName: "test-task-2",
                execution: 0,
                displayStatus: TaskStatus.Succeeded,
                baseStatus: TaskStatus.Succeeded,
              },
            ],
          },
        ],
        childVersions: [],
        generatedTaskCounts: [],
      },
    },
  },
};

const buildVariantsQueryMockNoFailedTasks: ApolloMock<
  BuildVariantsWithChildrenQuery,
  BuildVariantsWithChildrenQueryVariables
> = {
  request: {
    query: BUILD_VARIANTS_WITH_CHILDREN,
    variables: {
      id: patchId,
      statuses: [
        TaskStatus.Failed,
        TaskStatus.SetupFailed,
        TaskStatus.SystemFailed,
        TaskStatus.TaskTimedOut,
        TaskStatus.TestTimedOut,
        TaskStatus.KnownIssue,
        TaskStatus.SystemUnresponsive,
        TaskStatus.SystemTimedOut,
        TaskStatus.Succeeded,
        TaskStatus.Aborted,
      ],
    },
  },
  result: {
    data: {
      version: {
        __typename: "Version",
        id: patchId,
        buildVariants: [
          {
            __typename: "GroupedBuildVariant",
            displayName: "Ubuntu 18.04",
            variant: "ubuntu1804",
            tasks: [
              {
                __typename: "Task",
                id: "task_1",
                displayName: "test-task-1",
                execution: 0,
                displayStatus: TaskStatus.Succeeded,
                baseStatus: TaskStatus.Succeeded,
              },
            ],
          },
        ],
        childVersions: [],
        generatedTaskCounts: [],
      },
    },
  },
};

const buildVariantsQueryMockWithChildVersions: ApolloMock<
  BuildVariantsWithChildrenQuery,
  BuildVariantsWithChildrenQueryVariables
> = {
  request: {
    query: BUILD_VARIANTS_WITH_CHILDREN,
    variables: {
      id: patchId,
      statuses: [
        TaskStatus.Failed,
        TaskStatus.SetupFailed,
        TaskStatus.SystemFailed,
        TaskStatus.TaskTimedOut,
        TaskStatus.TestTimedOut,
        TaskStatus.KnownIssue,
        TaskStatus.SystemUnresponsive,
        TaskStatus.SystemTimedOut,
        TaskStatus.Succeeded,
        TaskStatus.Aborted,
      ],
    },
  },
  result: {
    data: {
      version: {
        __typename: "Version",
        id: patchId,
        buildVariants: [
          {
            __typename: "GroupedBuildVariant",
            displayName: "Ubuntu 18.04",
            variant: "ubuntu1804",
            tasks: [
              {
                __typename: "Task",
                id: "task_1",
                displayName: "test-task-1",
                execution: 0,
                displayStatus: TaskStatus.Failed,
                baseStatus: TaskStatus.Succeeded,
              },
            ],
          },
        ],
        childVersions: [
          {
            __typename: "Version",
            id: "child-version-id",
            projectMetadata: {
              __typename: "Project",
              id: "child-project",
              identifier: "child-project",
            },
            buildVariants: [
              {
                __typename: "GroupedBuildVariant",
                displayName: "Ubuntu 18.04",
                variant: "ubuntu1804",
                tasks: [
                  {
                    __typename: "Task",
                    id: "child_task_1",
                    displayName: "child-test-task-1",
                    execution: 0,
                    displayStatus: TaskStatus.Failed,
                    baseStatus: TaskStatus.Succeeded,
                  },
                ],
              },
            ],
            generatedTaskCounts: [],
          },
        ],
        generatedTaskCounts: [],
      },
    },
  },
};

const buildVariantsQueryErrorMock: ApolloMock<
  BuildVariantsWithChildrenQuery,
  BuildVariantsWithChildrenQueryVariables
> = {
  request: {
    query: BUILD_VARIANTS_WITH_CHILDREN,
    variables: {
      id: patchId,
      statuses: [
        TaskStatus.Failed,
        TaskStatus.SetupFailed,
        TaskStatus.SystemFailed,
        TaskStatus.TaskTimedOut,
        TaskStatus.TestTimedOut,
        TaskStatus.KnownIssue,
        TaskStatus.SystemUnresponsive,
        TaskStatus.SystemTimedOut,
        TaskStatus.Succeeded,
        TaskStatus.Aborted,
      ],
    },
  },
  result: {
    errors: [new GraphQLError("Failed to load tasks")],
  },
};

const restartVersionsMutationMock: ApolloMock<
  RestartVersionsMutation,
  RestartVersionsMutationVariables
> = {
  request: {
    query: RESTART_VERSIONS,
    variables: {
      versionId: patchId,
      versionsToRestart: [
        {
          versionId: patchId,
          taskIds: ["task_1"],
        },
      ],
      abort: false,
    },
  },
  result: {
    data: {
      restartVersions: [
        {
          __typename: "Version",
          id: patchId,
          status: "started",
          taskStatuses: ["failed", "started"],
          childVersions: [],
        },
      ],
    },
  },
};

const restartVersionsWithChildrenMutationMock: ApolloMock<
  RestartVersionsMutation,
  RestartVersionsMutationVariables
> = {
  request: {
    query: RESTART_VERSIONS,
    variables: {
      versionId: patchId,
      versionsToRestart: [
        {
          versionId: patchId,
          taskIds: ["task_1"],
        },
        {
          versionId: "child-version-id",
          taskIds: ["child_task_1"],
        },
      ],
      abort: false,
    },
  },
  result: {
    data: {
      restartVersions: [
        {
          __typename: "Version",
          id: patchId,
          status: "started",
          taskStatuses: ["failed", "started"],
          childVersions: [
            {
              __typename: "Version",
              id: "child-version-id",
              status: "started",
            },
          ],
        },
      ],
    },
  },
};

const restartVersionsMutationErrorMock: ApolloMock<
  RestartVersionsMutation,
  RestartVersionsMutationVariables
> = {
  request: {
    query: RESTART_VERSIONS,
    variables: {
      versionId: patchId,
      versionsToRestart: [
        {
          versionId: patchId,
          taskIds: ["task_1"],
        },
      ],
      abort: false,
    },
  },
  error: new GraphQLError("Failed to restart tasks"),
};
