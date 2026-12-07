import { MemoryRouter } from "react-router-dom";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  render,
  screen,
  stubGetClientRects,
  userEvent,
} from "@evg-ui/lib/test_utils";
import { ProjectSettingsTabRoutes } from "constants/routes";
import { HeaderButtons } from "./HeaderButtons";
import { ProjectType } from "./tabs/utils";

const { initial, saveSettings } = vi.hoisted(() => ({
  initial: { trunkEnabled: false },
  saveSettings: vi.fn(),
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
          trunkEnabled: true,
          patchDefinitions: {
            mergeQueueAliasesOverride: false,
            mergeQueueAliases: [],
          },
          githubMQTriggerAliases: [],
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
  beforeAll(() => {
    stubGetClientRects();
  });

  afterEach(() => {
    initial.trunkEnabled = false;
    saveSettings.mockReset();
  });

  const renderButtons = () => {
    const { Component } = RenderFakeToastContext(
      <MemoryRouter>
        <HeaderButtons
          id="project_id"
          projectType={ProjectType.Project}
          tab={ProjectSettingsTabRoutes.MergeQueue}
        />
      </MemoryRouter>,
    );
    render(<Component />);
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
    await user.click(checkboxes[2]);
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
});
