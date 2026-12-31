import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch,
  screen,
  userEvent,
} from "@evg-ui/lib/test_utils";
import { Requester } from "constants/requesters";
import { DISABLED_PROJECT_MESSAGE } from "utils/disabledProject";
import { ActionButtons } from "./ActionButtons";
import { TaskSelectionProvider } from "./TaskSelection";

const renderButtons = ({
  enabled,
  hidden = false,
  isPatch = true,
  requester = Requester.Patch,
}: {
  enabled: boolean;
  hidden?: boolean;
  isPatch?: boolean;
  requester?: string;
}) => {
  const { Component } = RenderFakeToastContext(
    <MockedProvider>
      <TaskSelectionProvider versionId="version_id">
        <ActionButtons
          activeTaskIds={[]}
          isPatch={isPatch}
          project={{
            id: "evergreen",
            branch: "main",
            enabled,
            hidden,
            identifier: "evergreen",
            owner: "evergreen-ci",
            repo: "evergreen",
          }}
          requester={requester}
          versionId="version_id"
        />
      </TaskSelectionProvider>
    </MockedProvider>,
  );
  renderWithRouterMatch(<Component />);
};

const openMenu = async () => {
  const user = userEvent.setup();
  await user.click(screen.getByTestId("ellipsis-btn"));
};

describe("version action buttons", () => {
  it("disables actions that run tasks when the project is disabled", async () => {
    renderButtons({ enabled: false });
    expect(screen.getByRole("button", { name: "Schedule" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Restart" })).toBeDisabled();

    await openMenu();
    expect(await screen.findByTestId("reconfigure-link")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(
      screen.getByRole("menuitem", { name: /Schedule failing base tasks/ }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByTestId("unschedule-patch")).not.toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("explains that a mainline version's project is disabled instead of suggesting Schedule", async () => {
    renderButtons({ enabled: false, isPatch: false });
    await openMenu();
    const user = userEvent.setup();
    await user.hover(await screen.findByText("Reconfigure tasks/variants"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      DISABLED_PROJECT_MESSAGE,
    );
  });

  it("keeps GitHub PR actions, but not base tasks, on disabled hidden projects", async () => {
    renderButtons({
      enabled: false,
      hidden: true,
      requester: Requester.GitHubPR,
    });
    expect(screen.getByRole("button", { name: "Schedule" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Restart" })).toBeEnabled();

    await openMenu();
    expect(
      await screen.findByRole("menuitem", {
        name: /Schedule failing base tasks/,
      }),
    ).toHaveAttribute("aria-disabled", "true");
  });
});
