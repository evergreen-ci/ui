import { useMutation, useQuery } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Side } from "@via-ds/components/types";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useSpawnAnalytics } from "analytics/spawn/useSpawnAnalytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import {
  DetachVolumeFromHostMutation,
  DetachVolumeFromHostMutationVariables,
  MyHostsQuery,
  MyHostsQueryVariables,
} from "gql/generated/types";
import { DETACH_VOLUME } from "gql/mutations";
import { MY_HOSTS } from "gql/queries";
import { TableVolume } from "types/spawn";

interface Props {
  volume: TableVolume;
}

export const UnmountButton: React.FC<Props> = ({ volume }) => {
  const dispatchToast = useToastContext();
  const spawnAnalytics = useSpawnAnalytics();

  const { data: myHostsData } = useQuery<MyHostsQuery, MyHostsQueryVariables>(
    MY_HOSTS,
  );

  const myHosts = myHostsData?.myHosts ?? [];

  const [detachVolume, { loading: loadingDetachVolume }] = useMutation<
    DetachVolumeFromHostMutation,
    DetachVolumeFromHostMutationVariables
  >(DETACH_VOLUME, {
    onError: (err) =>
      dispatchToast.error(`Error detaching volume: '${err.message}'`),
    onCompleted: () => {
      dispatchToast.success("Successfully unmounted the volume.");
    },
    refetchQueries: ["MyVolumes", "MyHosts"],
  });

  const volumeName = volume.displayName ? volume.displayName : volume.id;
  const hostName = volume.host?.displayName
    ? volume.host.displayName
    : volume.host?.id;
  // Check if myHosts has this volume as one of its homeVolumes. This handles the scenarios where
  // one of the volumes was a home volume but is no longer attached to a host
  const isHomeVolume = myHosts?.some((h) => h.homeVolumeID === volume.id);

  return isHomeVolume ? (
    <DisabledButtonTooltip isDisabled reason="Cannot unmount home volume.">
      <Button
        data-testid={`detach-btn-${volume.displayName || volume.id}`}
        isDisabled
        size="small"
      >
        Unmount
      </Button>
    </DisabledButtonTooltip>
  ) : (
    <Popconfirm
      data-testid="unmount-volume-popconfirm"
      onConfirm={() => {
        spawnAnalytics.sendEvent({
          name: "Changed unmounted volume on host",
          "volume.id": volume.id,
        });
        detachVolume({ variables: { volumeId: volume.id } });
      }}
      side={Side.Left}
      trigger={
        <Button
          data-testid={`detach-btn-${volume.displayName || volume.id}`}
          isDisabled={loadingDetachVolume || volume.migrating}
          size="small"
        >
          Unmount
        </Button>
      }
    >
      Detach this volume {volumeName} from host {hostName}?
    </Popconfirm>
  );
};
