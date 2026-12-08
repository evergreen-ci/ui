import { MemoryRouter } from "react-router-dom";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { ProjectSettingsTabRoutes } from "constants/routes";
import { HeaderButtons } from "./HeaderButtons";
import { ProjectType } from "./tabs/utils";

const { initial, saveSettings, state } = vi.hoisted(() => ({
  initial: { trunkEnabled: false as boolean | null },
  saveSettings: vi.fn(),
  state: {
    trunkEnabled: true as boolean | null,
    repoTrunkEnabled: undefined as boolean | undefined,
  },
}));

vi.mock("@apollo/client/react", () => ({
  useMutation: () => [saveSettings],
}));

vi.mock("analytics", () => ({
  useProjectSettingsAnalytics: () => ({ sendEvent: vi.fn() }),
}));

vi.mock("hooks", () => ({
  useHasProjectOrRepoEditPermission: () => ({ canEdit: true }),
}));

vi.mock("./Context", () => ({
  useProjectSettingsContext: () => ({
    getTab: () => ({
      formData: {
        mergeQueue: {
          enabled: true,
          trunkEnabled: state.trunkEnabled,
          repoTrunkEnabled: state.repoTrunkEnabled,
          patchDefinitions: {
            mergeQueueAliasesOverride: false,
            mergeQueueAliases: [],
          },
        },
      },
      hasChanges: true,
      hasError: false,
      initialData: {
        projectRef: {
          id: "project_id",
          commitQueue: { enabled: true, ...initial },
        },
      },
    }),
    saveTab: vi.fn(),
  }),
}));

describe("HeaderButtons Trunk merge queue", () => {
  afterEach(() => {
    initial.trunkEnabled = false;
    state.trunkEnabled = true;
    state.repoTrunkEnabled = undefined;
    saveSettings.mockReset();
  });

  const renderButtons = (projectType = ProjectType.Project) => {
    const { Component } = RenderFakeToastContext(
      <MemoryRouter>
        <HeaderButtons
          id="project_id"
          projectType={projectType}
          tab={ProjectSettingsTabRoutes.MergeQueue}
        />
      </MemoryRouter>,
    );
    render(<Component />);
  };

  const clickSave = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));
  };

  it("does not save enabling Trunk until the checklist is confirmed", async () => {
    const user = userEvent.setup();
    renderButtons();

    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(saveSettings).not.toHaveBeenCalled();

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    await user.click(checkboxes[1]);
    expect(screen.getByRole("button", { name: "Enable" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(checkboxes[2]);
    await user.click(checkboxes[3]);
    await user.click(screen.getByRole("button", { name: "Enable" }));

    expect(saveSettings).toHaveBeenCalledWith({
      variables: {
        projectSettings: expect.objectContaining({
          projectRef: expect.objectContaining({
            commitQueue: { enabled: true, trunkEnabled: true },
          }),
        }),
        section: "MERGE_QUEUE",
      },
    });
  });

  it("saves without the checklist when Trunk was already enabled", async () => {
    initial.trunkEnabled = true;
    const user = userEvent.setup();
    renderButtons();

    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(saveSettings).toHaveBeenCalledTimes(1);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });

  it("does not save when the checklist is cancelled and prompts again on the next save", async () => {
    const user = userEvent.setup();
    renderButtons();

    await clickSave(user);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(saveSettings).not.toHaveBeenCalled();

    await clickSave(user);
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it("prompts when an attached project defaults to a repo with Trunk enabled", async () => {
    state.trunkEnabled = null;
    state.repoTrunkEnabled = true;
    const user = userEvent.setup();
    renderButtons(ProjectType.AttachedProject);

    await clickSave(user);

    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it("saves without the checklist when an attached project already inherited Trunk from the repo", async () => {
    initial.trunkEnabled = null;
    state.trunkEnabled = null;
    state.repoTrunkEnabled = true;
    const user = userEvent.setup();
    renderButtons(ProjectType.AttachedProject);

    await clickSave(user);

    expect(saveSettings).toHaveBeenCalledTimes(1);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });

  const defaultToRepoTitle =
    "Are you sure you want to default all settings in this section to the repo settings?";

  it("shows the checklist before defaulting the page to a repo with Trunk enabled", async () => {
    state.repoTrunkEnabled = true;
    const user = userEvent.setup();
    renderButtons(ProjectType.AttachedProject);

    await user.click(
      screen.getByRole("button", { name: "Default to repo on page" }),
    );
    expect(screen.queryByText(defaultToRepoTitle)).toBeNull();

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    await user.click(checkboxes[1]);
    await user.click(checkboxes[2]);
    await user.click(checkboxes[3]);
    await user.click(screen.getByRole("button", { name: "Enable" }));

    expect(screen.getByText(defaultToRepoTitle)).toBeVisible();
    expect(saveSettings).not.toHaveBeenCalled();
  });
});
