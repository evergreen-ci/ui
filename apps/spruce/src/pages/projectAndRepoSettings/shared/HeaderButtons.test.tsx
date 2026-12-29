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

const { generalTab, saveChangesModal, saveSettings, sendEvent } = vi.hoisted(
  () => ({
    saveSettings: vi.fn(),
    sendEvent: vi.fn(),
    saveChangesModal: vi.fn(),
    generalTab: {
      formData: { debugSpawnHostsDisabled: true },
      hasChanges: true,
      hasError: false,
      initialData: {
        projectId: "project_id",
        projectRef: { id: "project_id", debugSpawnHostsDisabled: false },
      },
    },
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
    getTab: (tab: string) =>
      tab === "general"
        ? generalTab
        : {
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
          },
    saveTab: vi.fn(),
  }),
}));

vi.mock("./tabs/transformers", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./tabs/transformers")>();
  return {
    formToGqlMap: {
      ...actual.formToGqlMap,
      general: (formData: { debugSpawnHostsDisabled: boolean }) => ({
        projectId: "project_id",
        projectRef: {
          id: "project_id",
          debugSpawnHostsDisabled: formData.debugSpawnHostsDisabled,
        },
      }),
    },
  };
});

vi.mock("./SaveChangesModal", () => ({
  SaveChangesModal: ({
    after,
    onConfirm,
    open,
    warning,
  }: {
    after: unknown;
    onConfirm: () => void;
    open: boolean;
    warning?: React.ReactNode;
  }) => {
    saveChangesModal({ after });
    return open ? (
      <>
        {warning && <p>{warning}</p>}
        <button onClick={onConfirm} type="button">
          Save preview
        </button>
      </>
    ) : null;
  },
}));

describe("HeaderButtons", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    saveSettings.mockReset();
    sendEvent.mockReset();
    saveChangesModal.mockReset();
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

  it("explains that defaulting to repo opens a confirmation modal", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MemoryRouter>
        <HeaderButtons
          id="project_id"
          projectType={ProjectType.AttachedProject}
          tab={ProjectSettingsTabRoutes.General}
        />
      </MemoryRouter>,
    );
    render(<Component />);

    await user.tab();
    await user.tab();

    expect(
      screen.getByRole("button", { name: "Default to repo on page" }),
    ).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Clicking this button will open a confirmation modal with more information.",
    );
  });

  it("does not warn about debug spawn hosts for other changes", async () => {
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

    expect(
      screen.queryByText(/This change will disable debug spawn hosts/),
    ).not.toBeInTheDocument();
  });

  it("does not warn when re-enabling debug spawn hosts", async ({
    onTestFinished,
  }) => {
    const originalGeneralTab = { ...generalTab };
    onTestFinished(() => {
      Object.assign(generalTab, originalGeneralTab);
    });
    Object.assign(generalTab, {
      formData: { debugSpawnHostsDisabled: false },
      initialData: {
        projectId: "project_id",
        projectRef: { id: "project_id", debugSpawnHostsDisabled: true },
      },
    });
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MemoryRouter>
        <HeaderButtons
          id="project_id"
          projectType={ProjectType.Project}
          tab={ProjectSettingsTabRoutes.General}
        />
      </MemoryRouter>,
    );
    render(<Component />);

    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );

    expect(screen.getByRole("button", { name: "Save preview" })).toBeVisible();
    expect(
      screen.queryByText(/This change will disable debug spawn hosts/),
    ).not.toBeInTheDocument();
  });

  it("warns in the review modal and saves directly when disabling debug spawn hosts", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MemoryRouter>
        <HeaderButtons
          id="project_id"
          projectType={ProjectType.Project}
          tab={ProjectSettingsTabRoutes.General}
        />
      </MemoryRouter>,
    );
    render(<Component />);

    await user.click(
      screen.getByRole("button", { name: "Save changes on page" }),
    );

    expect(
      screen.getByText(/This change will disable debug spawn hosts/),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save preview" }));

    expect(saveSettings).toHaveBeenCalledWith({
      variables: {
        projectSettings: expect.objectContaining({
          projectRef: expect.objectContaining({
            debugSpawnHostsDisabled: true,
          }),
        }),
        section: "GENERAL",
      },
    });
  });
});
