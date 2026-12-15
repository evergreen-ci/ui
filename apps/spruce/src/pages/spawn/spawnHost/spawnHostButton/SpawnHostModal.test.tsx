import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch as render,
  screen,
  stubGetClientRects,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import { TokenExchangeState } from "components/Spawn/spawnHostModal/constants";
import {
  DistrosQuery,
  DistrosQueryVariables,
  MyPublicKeysQuery,
  MyPublicKeysQueryVariables,
  SpawnTaskQuery,
  SpawnTaskQueryVariables,
} from "gql/generated/types";
import {
  getSpruceConfigMock,
  getUserSettingsMock,
} from "gql/mocks/getSpruceConfig";
import { myVolumesQueryMock } from "gql/mocks/myVolumesQuery";
import { DISTROS, MY_PUBLIC_KEYS, SPAWN_TASK } from "gql/queries";
import { SpawnHostModal } from "./SpawnHostModal";

const { mockUseUserTokenExchange } = vi.hoisted(() => ({
  mockUseUserTokenExchange: vi.fn(
    (): TokenExchangeState => TokenExchangeState.NeedsAuthentication,
  ),
}));

vi.mock("./useUserTokenExchange", () => ({
  useUserTokenExchange: (skip: boolean) => {
    if (skip) {
      return TokenExchangeState.NeedsAuthentication;
    }
    return mockUseUserTokenExchange();
  },
}));

const distrosMock: ApolloMock<DistrosQuery, DistrosQueryVariables> = {
  request: { query: DISTROS, variables: { onlySpawnable: true } },
  result: {
    data: {
      distros: [
        {
          id: "test-distro",
          name: "test-distro",
          adminOnly: false,
          aliases: [],
          availableRegions: ["us-east-1"],
          isVirtualWorkStation: false,
        },
        {
          id: "ubuntu1804-workstation",
          name: "ubuntu1804-workstation",
          adminOnly: false,
          aliases: [],
          availableRegions: ["us-east-1"],
          isVirtualWorkStation: true,
        },
      ],
    },
  },
};

const myPublicKeysMock: ApolloMock<
  MyPublicKeysQuery,
  MyPublicKeysQueryVariables
> = {
  request: { query: MY_PUBLIC_KEYS, variables: {} },
  result: {
    data: {
      myPublicKeys: [{ __typename: "PublicKey", key: "abc", name: "MBP" }],
    },
  },
};

const spawnTaskMock: ApolloMock<SpawnTaskQuery, SpawnTaskQueryVariables> = {
  request: { query: SPAWN_TASK, variables: { taskId: "t1" } },
  result: {
    data: {
      task: {
        __typename: "Task",
        id: "t1",
        buildVariant: "ubuntu",
        buildVariantDisplayName: "Ubuntu",
        displayName: "my-task",
        displayStatus: "success",
        execution: 0,
        revision: "abc1234",
        details: null,
        executionSteps: null,
        project: {
          __typename: "Project",
          id: "proj",
          debugSpawnHostsDisabled: false,
          spawnHostScriptPath: "",
        },
      },
    },
  },
};

const baseMocks = [
  getSpruceConfigMock,
  getUserSettingsMock,
  distrosMock,
  myPublicKeysMock,
  myVolumesQueryMock,
  spawnTaskMock,
];

describe("SpawnHostModal token gate", () => {
  const originalResizeObserver = window.ResizeObserver;

  beforeAll(() => {
    stubGetClientRects();
  });

  beforeEach(() => {
    window.ResizeObserver = vi.fn().mockImplementation(function () {
      return {
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      };
    });
    mockUseUserTokenExchange.mockReturnValue(
      TokenExchangeState.NeedsAuthentication,
    );
  });

  afterAll(() => {
    window.ResizeObserver = originalResizeObserver;
  });

  it("disables Spawn when load-task-data is checked and the user has no valid token", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <SpawnHostModal open setOpen={() => {}} />,
    );
    render(
      <MockedProvider mocks={baseMocks}>
        <Component />
      </MockedProvider>,
      { route: "/?taskId=t1&distroId=test-distro", path: "/" },
    );

    const spawnButton = await screen.findByRole("button", {
      name: /Spawn a host/i,
    });

    const loadDataCheckbox = await screen.findByTestId("load-data-checkbox");
    const loadDataLabel = screen.getByText(/Load data for/); // Need to click labels on LeafyGreen checkboxes because of pointer-events: none.

    // loadDataOntoHostAtStartup defaults to true when spawning from a task.
    await waitFor(() => {
      expect(spawnButton).toHaveAttribute("aria-disabled", "true");
    });
    expect(loadDataCheckbox).toBeChecked();

    await user.click(loadDataLabel);
    await waitFor(() => {
      expect(spawnButton.getAttribute("aria-disabled")).not.toBe("true");
    });

    await user.click(loadDataLabel);
    await waitFor(() => {
      expect(spawnButton).toHaveAttribute("aria-disabled", "true");
    });
  });

  it("keeps Spawn enabled when load-task-data is checked if the user has a valid token", async () => {
    const user = userEvent.setup();
    mockUseUserTokenExchange.mockReturnValue(TokenExchangeState.TokenValid);
    const { Component } = RenderFakeToastContext(
      <SpawnHostModal open setOpen={() => {}} />,
    );
    render(
      <MockedProvider mocks={baseMocks}>
        <Component />
      </MockedProvider>,
      { route: "/?taskId=t1&distroId=test-distro", path: "/" },
    );

    const spawnButton = await screen.findByRole("button", {
      name: /Spawn a host/i,
    });

    await waitFor(() => {
      expect(spawnButton.getAttribute("aria-disabled")).not.toBe("true");
    });

    const loadDataCheckbox = await screen.findByTestId("load-data-checkbox");
    const loadDataLabel = screen.getByText(/Load data for/); // Need to click labels on LeafyGreen checkboxes because of pointer-events: none.
    expect(loadDataCheckbox).toBeChecked();

    await user.click(loadDataLabel);
    await waitFor(() => {
      expect(spawnButton.getAttribute("aria-disabled")).not.toBe("true");
    });

    await user.click(loadDataLabel);
    await waitFor(() => {
      expect(spawnButton.getAttribute("aria-disabled")).not.toBe("true");
    });
  });

  it("shows volume options after selecting a virtual workstation", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <SpawnHostModal open setOpen={() => {}} />,
    );
    render(
      <MockedProvider mocks={baseMocks}>
        <Component />
      </MockedProvider>,
      { route: "/?taskId=t1&distroId=test-distro", path: "/" },
    );

    const distroInput = await screen.findByTestId("distro-input");
    await user.click(distroInput);
    await user.click(
      screen.getByTestId("distro-option-ubuntu1804-workstation"),
    );

    expect(await screen.findByTestId("volume-select")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
