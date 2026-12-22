import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  MockedResponse,
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  DetachVolumeFromHostMutation,
  DetachVolumeFromHostMutationVariables,
  MyHostsQuery,
  MyHostsQueryVariables,
  RemoveVolumeMutation,
  RemoveVolumeMutationVariables,
} from "gql/generated/types";
import { DETACH_VOLUME, REMOVE_VOLUME } from "gql/mutations";
import { MY_HOSTS } from "gql/queries";
import { MyHost, TableVolume } from "types/spawn";
import { SpawnVolumeTableActions } from "./SpawnVolumeTableActions";

const renderActions = (volume: TableVolume, mocks: MockedResponse[] = []) => {
  const { Component, dispatchToast } = RenderFakeToastContext(
    <SpawnVolumeTableActions maxSpawnableLimit={1000} volume={volume} />,
  );
  render(
    <MockedProvider
      mocks={[
        { ...myHostsMock, maxUsageCount: Number.POSITIVE_INFINITY },
        ...mocks,
      ]}
    >
      <Component />
    </MockedProvider>,
  );
  return { dispatchToast };
};

describe("spawnVolumeTableActions", () => {
  it("deletes a free volume after confirmation", async () => {
    const user = userEvent.setup();
    const { dispatchToast } = renderActions(freeVolume, [removeVolumeMock]);

    await user.click(
      screen.getByRole("button", { name: "Delete volume my-volume" }),
    );
    await waitFor(() => {
      expect(screen.getByText("Delete volume “my-volume”?")).toBeVisible();
    });
    await user.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledWith(
        "Successfully deleted the volume.",
      );
    });
  });

  it("unmounts a mounted volume after confirmation", async () => {
    const user = userEvent.setup();
    const { dispatchToast } = renderActions(mountedVolume, [detachVolumeMock]);

    await user.click(screen.getByRole("button", { name: "Unmount" }));
    await waitFor(() => {
      expect(
        screen.getByText("Detach this volume my-volume from host my-host?"),
      ).toBeVisible();
    });
    await user.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledWith(
        "Successfully unmounted the volume.",
      );
    });
  });

  it("opens the attach modal for a free volume", async () => {
    const user = userEvent.setup();
    renderActions(freeVolume);

    await user.click(screen.getByRole("button", { name: "Attach" }));
    await waitFor(() => {
      expect(screen.getByTestId("attach-volume-modal")).toBeVisible();
    });
    expect(screen.getByText("Attach Volume to Host")).toBeVisible();
  });

  it("closes the unmount confirmation when the button is pressed again", async () => {
    const user = userEvent.setup();
    renderActions(mountedVolume);

    const unmountButton = screen.getByRole("button", { name: "Unmount" });
    await user.click(unmountButton);
    const popconfirm = await screen.findByTestId("unmount-volume-popconfirm");
    await waitFor(() => {
      expect(popconfirm).toBeVisible();
    });
    await user.click(unmountButton);
    await waitFor(() => {
      expect(popconfirm).not.toBeVisible();
    });
  });

  it("explains why a host's home volume can't be unmounted", async () => {
    const user = userEvent.setup();
    renderActions({ ...mountedVolume, id: homeVolumeId });

    const reason = "Cannot unmount home volume.";
    const wrapper = await screen.findByRole("generic", { description: reason });
    expect(screen.getByRole("button", { name: "Unmount" })).toBeDisabled();
    await user.tab();
    await user.tab();
    expect(wrapper).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(reason);
  });

  it.each([
    ["free", { host: null, homeVolume: false }, "Attach"],
    ["mounted", { homeVolume: false }, "Unmount"],
    ["home", { homeVolume: true }, "Migrate"],
  ])(
    "disables every action while a %s volume is migrating",
    (_, overrides, action) => {
      renderActions({ ...mountedVolume, ...overrides, migrating: true });

      const buttons = screen.getAllByRole("button");
      expect(buttons).toHaveLength(3);
      expect(screen.getByRole("button", { name: action })).toBeInTheDocument();
      buttons.forEach((button) => {
        expect(button).toBeDisabled();
      });
    },
  );
});

const homeVolumeId = "vol-home";

const freeVolume: TableVolume = {
  __typename: "Volume",
  id: "vol-1",
  displayName: "my-volume",
  availabilityZone: "us-east-1a",
  createdBy: "me",
  creationTime: new Date("2020-11-05T18:19:39Z"),
  expiration: new Date("2020-11-12T18:19:39Z"),
  homeVolume: false,
  host: null,
  migrating: false,
  noExpiration: false,
  size: 100,
  type: "gp3",
};

const mountedVolume: TableVolume = {
  ...freeVolume,
  host: {
    __typename: "Host",
    id: "i-1",
    displayName: "my-host",
    noExpiration: false,
  },
};

const hostWithHomeVolume: MyHost = {
  __typename: "Host",
  id: "i-2",
  availabilityZone: "us-east-1a",
  displayName: "other-host",
  distro: null,
  expiration: null,
  homeVolume: null,
  homeVolumeID: homeVolumeId,
  hostUrl: "",
  instanceTags: [],
  instanceType: "m5.xlarge",
  noExpiration: true,
  persistentDnsName: "",
  provider: "ec2-ondemand",
  sleepSchedule: null,
  startedBy: "me",
  status: "running",
  tag: "tag",
  uptime: null,
  user: "me",
  volumes: [],
};

const myHostsMock: ApolloMock<MyHostsQuery, MyHostsQueryVariables> = {
  request: { query: MY_HOSTS, variables: {} },
  result: { data: { myHosts: [hostWithHomeVolume] } },
};

const removeVolumeMock: ApolloMock<
  RemoveVolumeMutation,
  RemoveVolumeMutationVariables
> = {
  request: { query: REMOVE_VOLUME, variables: { volumeId: freeVolume.id } },
  result: { data: { removeVolume: true } },
};

const detachVolumeMock: ApolloMock<
  DetachVolumeFromHostMutation,
  DetachVolumeFromHostMutationVariables
> = {
  request: { query: DETACH_VOLUME, variables: { volumeId: mountedVolume.id } },
  result: { data: { detachVolumeFromHost: true } },
};
