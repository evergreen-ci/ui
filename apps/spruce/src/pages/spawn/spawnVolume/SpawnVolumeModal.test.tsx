import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  MockedResponse,
  renderWithRouterMatch as render,
  screen,
  stubGetClientRects,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  MyHostsQuery,
  MyHostsQueryVariables,
  SpawnVolumeMutation,
  SpawnVolumeMutationVariables,
  SubnetAvailabilityZonesQuery,
  SubnetAvailabilityZonesQueryVariables,
} from "gql/generated/types";
import { getSpruceConfigMock } from "gql/mocks/getSpruceConfig";
import { getUserMock } from "gql/mocks/getUser";
import { myVolumesQueryMock } from "gql/mocks/myVolumesQuery";
import { SPAWN_VOLUME } from "gql/mutations";
import { MY_HOSTS, SUBNET_AVAILABILITY_ZONES } from "gql/queries";
import { SpawnVolumeModal } from "./SpawnVolumeModal";

const selectOption = async (dataTestId: string, option: string) => {
  const user = userEvent.setup();
  const trigger = within(screen.getByTestId(dataTestId)).getByRole("button");
  expect(trigger).toBeEnabled();
  await user.click(trigger);
  await user.click(await screen.findByRole("option", { name: option }));
  expect(trigger).toHaveTextContent(option);
};

describe("spawnVolumeModal", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  it("does not render the Spawn Volume Modal when the visible prop is false", () => {
    const { Component } = RenderFakeToastContext(
      <SpawnVolumeModal
        maxSpawnableLimit={1000}
        onCancel={() => {}}
        visible={false}
      />,
    );
    render(
      <MockedProvider mocks={baseMocks}>
        <Component />
      </MockedProvider>,
    );
    expect(screen.queryByTestId("spawn-volume-modal")).not.toBeInTheDocument();
  });

  it("form contains default values on initial render", async () => {
    const { Component } = RenderFakeToastContext(
      <SpawnVolumeModal maxSpawnableLimit={1000} onCancel={() => {}} visible />,
    );
    render(
      <MockedProvider mocks={baseMocks}>
        <Component />
      </MockedProvider>,
    );
    await waitFor(() => {
      expect(screen.queryByTestId("spawn-volume-modal")).toBeVisible();
    });
    expect(
      within(screen.getByTestId("volume-size-input")).getByRole("textbox"),
    ).toHaveValue("256");
    expect(
      within(screen.getByTestId("availability-zone-select")).getByRole(
        "button",
      ),
    ).toHaveTextContent("us-east-1a");
    expect(
      within(screen.getByTestId("type-select")).getByRole("button"),
    ).toHaveTextContent("gp3");
    expect(screen.queryByLabelText("Never expire")).not.toBeChecked();
    expect(
      within(screen.getByTestId("host-select")).getByRole("button"),
    ).toBeDisabled();
    expect(screen.queryByText("No hosts available.")).toBeVisible();
  });

  it("form submission succeeds with default values", async () => {
    const user = userEvent.setup();
    const spawnVolumeMutation: ApolloMock<
      SpawnVolumeMutation,
      SpawnVolumeMutationVariables
    > = {
      request: {
        query: SPAWN_VOLUME,
        variables: {
          spawnVolumeInput: {
            availabilityZone: "us-east-1a",
            size: 256,
            type: "gp3",
            expiration: null,
            noExpiration: true,
            hostId: null,
          },
        },
      },
      result: { data: { spawnVolume: true } },
    };
    const { Component, dispatchToast } = RenderFakeToastContext(
      <SpawnVolumeModal maxSpawnableLimit={1000} onCancel={() => {}} visible />,
    );
    render(
      <MockedProvider mocks={[...baseMocks, spawnVolumeMutation]}>
        <Component />
      </MockedProvider>,
    );
    await waitFor(() => {
      expect(screen.queryByTestId("spawn-volume-modal")).toBeVisible();
    });
    expect(screen.queryByLabelText("Never expire")).toBeEnabled();
    await user.click(screen.getByText("Never expire"));

    const spawnButton = screen.getByText("Spawn", { exact: true });
    await waitFor(() => {
      expect(spawnButton).toBeEnabled();
    });
    await user.click(spawnButton);
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledTimes(1);
    });
  }, 10000);

  it("form submission succeeds after adjusting inputs", async () => {
    const user = userEvent.setup();
    const spawnVolumeMutation: ApolloMock<
      SpawnVolumeMutation,
      SpawnVolumeMutationVariables
    > = {
      request: {
        query: SPAWN_VOLUME,
        variables: {
          spawnVolumeInput: {
            availabilityZone: "us-east-1c",
            size: 24,
            type: "st1",
            expiration: null,
            noExpiration: true,
            hostId: "i-00b212e96b3f91079",
          },
        },
      },
      result: { data: { spawnVolume: true } },
    };
    const { Component, dispatchToast } = RenderFakeToastContext(
      <SpawnVolumeModal maxSpawnableLimit={1000} onCancel={() => {}} visible />,
    );
    render(
      <MockedProvider mocks={[...baseMocks, spawnVolumeMutation]}>
        <Component />
      </MockedProvider>,
    );
    await waitFor(() => {
      expect(screen.queryByTestId("spawn-volume-modal")).toBeVisible();
    });

    // Modify form values
    const sizeInput = within(screen.getByTestId("volume-size-input")).getByRole(
      "textbox",
    );
    await user.clear(sizeInput);
    await user.type(sizeInput, "24");
    expect(sizeInput).toHaveValue("24");
    await selectOption("availability-zone-select", "us-east-1c");
    await selectOption("type-select", "st1");
    await selectOption("host-select", "i-00b212e96b3f91079");
    expect(screen.queryByLabelText("Never expire")).toBeEnabled();
    await user.click(screen.getByText("Never expire"));

    // Click spawn button
    const spawnButton = screen.getByText("Spawn", { exact: true });
    await waitFor(() => {
      expect(spawnButton).toBeEnabled();
    });
    await user.click(spawnButton);
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledTimes(1);
    });
  }, 15000);
});

const myHostsMock: ApolloMock<MyHostsQuery, MyHostsQueryVariables> = {
  request: {
    query: MY_HOSTS,
    variables: {},
  },
  result: {
    data: {
      myHosts: [
        {
          expiration: new Date("2021-10-28T22:37:40Z"),
          distro: {
            isVirtualWorkStation: true,
            id: "ubuntu1804-workstation",
            user: "ubuntu",
            workDir: "/home/ubuntu",
            isWindows: false,
          },
          hostUrl: "ec2-34-201-138-106.compute-1.amazonaws.com",
          homeVolumeID: "vol-07fa9f6b5c2067e34",
          homeVolume: {
            id: "home-volume-id",
            displayName: "",
          },
          id: "i-00a902e96b3f91079",
          instanceType: "m5.xlarge",
          instanceTags: [
            {
              key: "name",
              value: "i-00a902e96b3f91079",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "distro",
              value: "ubuntu1804-workstation",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "evergreen-service",
              value: "evergreenapp-19.build.10gen.cc",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "username",
              value: "evergreen application server user",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "owner",
              value: "taaaa.arst",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "mode",
              value: "production",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "start-time",
              value: "20201014223740",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "expire-on",
              value: "2020-11-13",
              canBeModified: false,
              __typename: "InstanceTag",
            },
          ],
          volumes: [
            {
              displayName: "",
              migrating: false,
              id: "vol-0cf616375140c067e",
              __typename: "Volume",
            },
          ],
          noExpiration: false,
          persistentDnsName: "",
          provider: "ec2-fleet",
          status: "running",
          startedBy: "arst.arst",
          tag: "evg-ubuntu1804-workstation-20201014223740-6478743249380995507",
          user: "ubuntu",
          uptime: new Date("2020-10-14T22:37:40Z"),
          displayName: "",
          availabilityZone: "us-east-1c",
          __typename: "Host",
        },
        {
          expiration: new Date("2021-10-28T22:37:40Z"),
          distro: {
            isVirtualWorkStation: true,
            id: "ubuntu1804-workstation",
            user: "ubuntu",
            workDir: "/home/ubuntu",
            isWindows: false,
          },
          hostUrl: "ec2-34-201-138-106.compute-1.amazonaws.com",
          homeVolumeID: "vol-07fa9f6b5c2067e34",
          homeVolume: {
            id: "home-volume-id",
            displayName: "",
          },
          id: "i-00b212e96b3f91079",
          instanceType: "m5.xlarge",
          instanceTags: [
            {
              key: "name",
              value: "i-00b212e96b3f91079",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "distro",
              value: "ubuntu1804-workstation",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "evergreen-service",
              value: "evergreenapp-19.build.10gen.cc",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "username",
              value: "evergreen application server user",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "owner",
              value: "asrta.asrt",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "mode",
              value: "production",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "start-time",
              value: "20201014223740",
              canBeModified: false,
              __typename: "InstanceTag",
            },
            {
              key: "expire-on",
              value: "2020-11-13",
              canBeModified: false,
              __typename: "InstanceTag",
            },
          ],
          volumes: [
            {
              displayName: "",
              migrating: false,
              id: "vol-0cf616375140c067e",
              __typename: "Volume",
            },
          ],
          noExpiration: false,
          persistentDnsName: "",
          provider: "ec2-fleet",
          status: "running",
          startedBy: "asrt.arsts",
          tag: "evg-ubuntu1804-workstation-20201014223740-6478743249380995507",
          user: "ubuntu",
          uptime: new Date("2020-10-14T22:37:40Z"),
          displayName: "",
          availabilityZone: "us-east-1c",
          __typename: "Host",
        },
      ],
    },
  },
};

const subnetZonesMock: ApolloMock<
  SubnetAvailabilityZonesQuery,
  SubnetAvailabilityZonesQueryVariables
> = {
  request: {
    query: SUBNET_AVAILABILITY_ZONES,
    variables: {},
  },
  result: {
    data: {
      subnetAvailabilityZones: [
        "us-east-1a",
        "us-east-1b",
        "us-east-1c",
        "us-east-1d",
        "us-east-1e",
        "us-east-1f",
        "us-west-1a",
        "us-west-1c",
        "ap-southeast-2a",
        "ap-southeast-2b",
        "eu-west-1a",
        "eu-west-1b",
      ],
    },
  },
};

const baseMocks: MockedResponse[] = [
  getUserMock,
  subnetZonesMock,
  myHostsMock,
  getSpruceConfigMock,
  myVolumesQueryMock,
];
