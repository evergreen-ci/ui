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
import * as notificationUtils from "./tabs/NotificationsTab/utils";
import { ProjectType } from "./tabs/utils";

const { getTab, saveChangesModal, saveSettings, sendEvent } = vi.hoisted(
  () => ({
    getTab: vi.fn(),
    saveSettings: vi.fn(),
    sendEvent: vi.fn(),
    saveChangesModal: vi.fn(),
  }),
);

vi.mock("@apollo/client/react", () => ({
  useMutation: () => [saveSettings],
}));

vi.mock("analytics", () => ({
  useProjectSettingsAnalytics: () => ({ sendEvent }),
}));

vi.mock("hooks", () => ({
  useHasProjectOrRepoEditPermission: () => ({ canEdit: true }),
}));

vi.mock("./Context", () => ({
  useProjectSettingsContext: () => ({
    getTab,
    saveTab: vi.fn(),
  }),
}));

const notificationsTab = {
  formData: {
    buildBreakSettings: { notifyOnBuildFailure: false },
    subscriptions: [
      {
        subscriptionData: {
          id: "webhook_subscription",
          event: {
            eventSelect: "any-task-finishes",
            extraFields: {},
          },
          notification: {
            notificationSelect: "evergreen-webhook",
            webhookInput: {
              secretInput: "",
              urlInput: "https://example.com/webhook",
              httpHeaders: [],
              retryInput: 1,
              minDelayInput: 100,
              timeoutInput: 1000,
            },
          },
        },
      },
    ],
  },
  hasChanges: true,
  hasError: false,
  initialData: {
    projectId: "project_id",
    projectRef: {
      id: "project_id",
      notifyOnBuildFailure: false,
    },
    subscriptions: [],
  },
};

vi.mock("./SaveChangesModal", () => ({
  SaveChangesModal: ({
    after,
    onConfirm,
    open,
  }: {
    after: unknown;
    onConfirm: () => void;
    open: boolean;
  }) => {
    saveChangesModal({ after });
    return open ? (
      <button onClick={onConfirm} type="button">
        Save preview
      </button>
    ) : null;
  },
}));

describe("HeaderButtons", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  beforeEach(() => {
    getTab.mockReturnValue(notificationsTab);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    saveSettings.mockReset();
    sendEvent.mockReset();
    saveChangesModal.mockReset();
    getTab.mockReset();
  });

  it("saves the generated webhook secret displayed in the review modal", async () => {
    vi.spyOn(notificationUtils, "generateWebhookSecret").mockReturnValue(
      "preview-secret",
    );
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MemoryRouter>
        <HeaderButtons
          id="project_id"
          projectType={ProjectType.Project}
          tab={ProjectSettingsTabRoutes.Notifications}
        />
      </MemoryRouter>,
    );

    render(<Component />);

    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );

    expect(saveChangesModal).toHaveBeenLastCalledWith({
      after: expect.objectContaining({
        subscriptions: [
          expect.objectContaining({
            subscriber: expect.objectContaining({
              webhookSubscriber: expect.objectContaining({
                secret: "preview-secret",
              }),
            }),
          }),
        ],
      }),
    });

    await user.click(screen.getByRole("button", { name: "Save preview" }));

    expect(saveSettings).toHaveBeenCalledWith({
      variables: {
        projectSettings: expect.objectContaining({
          subscriptions: [
            expect.objectContaining({
              subscriber: expect.objectContaining({
                webhookSubscriber: expect.objectContaining({
                  secret: "preview-secret",
                }),
              }),
            }),
          ],
        }),
        section: "NOTIFICATIONS",
      },
    });
  });

  it("requires the Trunk checklist before enabling the Trunk merge queue", async () => {
    getTab.mockReturnValue({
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
        projectId: "project_id",
        projectRef: {
          id: "project_id",
          commitQueue: { enabled: true, trunkEnabled: false },
        },
      },
    });
    const user = userEvent.setup();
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

    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );
    await user.click(screen.getByRole("button", { name: "Save preview" }));
    expect(screen.getByTestId("trunk-merge-queue-modal")).toBeVisible();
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
});
