import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  fireEvent,
  renderWithRouterMatch,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { finishedTaskStatuses } from "constants/task";
import { UNSCHEDULE_VERSION_TASKS } from "gql/mutations";
import { BUILD_VARIANTS_WITH_CHILDREN } from "gql/queries";
import { DropdownMenu } from "./DropdownMenu";

const unscheduleMock = {
  delay: 500,
  request: {
    query: UNSCHEDULE_VERSION_TASKS,
    variables: { versionId: "patch_id", abort: true },
  },
  result: { data: { unscheduleVersionTasks: "patch_id" } },
};

const buildVariantsMock = {
  request: {
    query: BUILD_VARIANTS_WITH_CHILDREN,
    variables: {
      id: "patch_id",
      statuses: [...finishedTaskStatuses, TaskStatus.Aborted],
    },
  },
  result: {
    data: {
      version: {
        __typename: "Version",
        id: "patch_id",
        buildVariants: [
          {
            __typename: "GroupedBuildVariant",
            displayName: "Ubuntu",
            tasks: [
              {
                __typename: "Task",
                id: "task_1",
                baseStatus: "success",
                displayName: "compile",
                displayStatus: "failed",
                execution: 0,
              },
            ],
            variant: "ubuntu",
          },
        ],
        childVersions: null,
        generatedTaskCounts: [],
      },
    },
  },
};

const renderMenu = () => {
  const { Component } = RenderFakeToastContext(
    <MockedProvider
      mocks={[unscheduleMock, buildVariantsMock, buildVariantsMock]}
    >
      <DropdownMenu
        hasVersion
        isMergeQueuePatch={false}
        isPatchHidden={false}
        patchId="patch_id"
      />
    </MockedProvider>,
  );
  return renderWithRouterMatch(<Component />);
};

const openUnschedulePopconfirm = async (
  user: ReturnType<typeof userEvent.setup>,
) => {
  await user.click(screen.getByTestId("patch-card-dropdown"));
  await user.click(await screen.findByTestId("unschedule-patch"));
  await waitFor(() => {
    expect(screen.getByTestId("unschedule-patch-popconfirm")).toBeVisible();
  });
};

describe("patch card dropdown menu", () => {
  it("keeps the menu open when a popconfirm item is selected", async () => {
    const user = userEvent.setup();
    renderMenu();
    await openUnschedulePopconfirm(user);
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("highlights the item whose popconfirm is open", async () => {
    const user = userEvent.setup();
    renderMenu();
    await openUnschedulePopconfirm(user);
    expect(screen.getByTestId("unschedule-patch").className).toMatch(
      /openItem/,
    );
  });

  it("closes the popconfirm first on Escape, then the menu", async () => {
    const user = userEvent.setup();
    renderMenu();
    await openUnschedulePopconfirm(user);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(
        screen.queryByTestId("unschedule-patch-popconfirm"),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByRole("menu")).toBeVisible();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("disables the unschedule item while the mutation is in flight", async () => {
    const user = userEvent.setup();
    renderMenu();
    await openUnschedulePopconfirm(user);

    await user.click(screen.getByTestId("popconfirm-confirm-button"));

    await waitFor(() => {
      expect(screen.getByTestId("unschedule-patch")).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    });
  });

  it("closes the menu once the popconfirm is confirmed", async () => {
    const user = userEvent.setup();
    renderMenu();
    await openUnschedulePopconfirm(user);

    await user.click(screen.getByTestId("popconfirm-confirm-button"));

    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("clears the restart selection when the drawer is cancelled and reopened", async () => {
    const user = userEvent.setup();
    renderMenu();

    const openRestartModal = async () => {
      await user.click(screen.getByTestId("patch-card-dropdown"));
      await user.click(await screen.findByTestId("restart-version"));
      await screen.findByTestId("variant-checkbox-select-all");
      await waitFor(() => {
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      });
    };

    await openRestartModal();
    await user.click(screen.getByText("Ubuntu"));
    const restartButton = () => screen.getByRole("button", { name: "Restart" });
    await waitFor(() => {
      expect(restartButton()).toBeEnabled();
    });

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.getByTestId("version-restart-drawer")).not.toBeVisible();
    });
    fireEvent.transitionEnd(screen.getByTestId("version-restart-drawer"));

    await openRestartModal();
    expect(restartButton()).toBeDisabled();
    expect(screen.getByTestId("task-status-badge")).toHaveTextContent(
      "0 of 1 Selected",
    );
  });
});
