import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { TaskStatus } from "@evg-ui/lib/types/task";
import * as PatchActionPopovers from "components/PatchActionPopovers";
import { finishedTaskStatuses } from "constants/task";
import { BuildVariantsWithChildrenQuery } from "gql/generated/types";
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

const renderMenu = (
  otherMenu?: React.ReactNode,
  childVersions: BuildVariantsWithChildrenQuery["version"]["childVersions"] = null,
) => {
  const variants = {
    ...buildVariantsMock,
    result: {
      data: {
        version: { ...buildVariantsMock.result.data.version, childVersions },
      },
    },
  };
  const { Component } = RenderFakeToastContext(
    <MockedProvider mocks={[unscheduleMock, variants, variants]}>
      <>
        {otherMenu}
        <DropdownMenu
          hasVersion
          isMergeQueuePatch={false}
          isPatchHidden={false}
          patchId="patch_id"
        />
      </>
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
  it("anchors the popconfirm to the selected item when another menu uses the same item ID", async () => {
    const user = userEvent.setup();
    using popover = vi.spyOn(PatchActionPopovers, "UnscheduleTasksPopover");
    renderMenu(
      <div hidden role="menu">
        <div data-key="unschedule" role="menuitem">
          Unschedule another patch
        </div>
      </div>,
    );
    await user.click(screen.getByTestId("patch-card-dropdown"));
    const selectedItem = await screen.findByTestId("unschedule-patch");

    await user.click(selectedItem);

    await waitFor(() => {
      expect(screen.getByTestId("unschedule-patch-popconfirm")).toBeVisible();
      expect(popover.mock.calls.at(-1)?.[0].refEl?.current).toBe(selectedItem);
    });
  });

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

  it("clears the restart selection when the modal is cancelled and reopened", async () => {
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
      expect(restartButton()).toHaveAttribute("aria-disabled", "false");
    });

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.getByTestId("version-restart-modal")).not.toBeVisible();
    });

    await openRestartModal();
    expect(restartButton()).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByTestId("task-status-badge")).toHaveTextContent(
      "0 of 1 Selected",
    );
  });

  it("names downstream restart targets when project metadata is missing", async () => {
    const user = userEvent.setup();
    renderMenu(undefined, [
      {
        id: "downstream-version",
        generatedTaskCounts: [],
        projectMetadata: null,
        buildVariants: [],
      },
    ]);
    await user.click(screen.getByTestId("patch-card-dropdown"));
    await user.click(await screen.findByTestId("restart-version"));

    const trigger = await screen.findByRole("button", {
      name: "Downstream project 1",
    });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
