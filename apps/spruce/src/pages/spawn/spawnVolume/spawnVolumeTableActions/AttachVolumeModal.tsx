import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Body, Disclaimer, Link, Text } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useSpawnAnalytics } from "analytics/spawn/useSpawnAnalytics";
import { AttachVolumeSelect } from "components/Spawn";
import { hostMountVolumeDocumentationUrl } from "constants/externalResources";
import {
  AttachVolumeToHostMutation,
  AttachVolumeToHostMutationVariables,
} from "gql/generated/types";
import { ATTACH_VOLUME } from "gql/mutations";
import { MyVolume } from "types/spawn";

interface Props {
  visible: boolean;
  onCancel: () => void;
  volume: MyVolume;
}

export const AttachVolumeModal: React.FC<Props> = ({
  onCancel,
  visible,
  volume,
}) => {
  const dispatchToast = useToastContext();
  const spawnAnalytics = useSpawnAnalytics();
  const [attachVolume, { loading: loadingAttachVolume }] = useMutation<
    AttachVolumeToHostMutation,
    AttachVolumeToHostMutationVariables
  >(ATTACH_VOLUME, {
    onError: (err) =>
      dispatchToast.error(`Error attaching volume: '${err.message}'`),
    onCompleted: () => {
      dispatchToast.success("Successfully mounted the volume.");
    },
    refetchQueries: ["MyVolumes", "MyHosts"],
  });
  const targetAvailabilityZone = volume.availabilityZone;
  const [selectedHostId, setSelectedHostId] = useState("");

  const onConfirm = () => {
    spawnAnalytics.sendEvent({
      name: "Changed mounted volume on host",
      "volume.id": volume.id,
      "host.id": selectedHostId,
    });
    attachVolume({
      variables: {
        volumeAndHost: {
          volumeId: volume.id,
          hostId: selectedHostId,
        },
      },
    });
  };

  return (
    <DialogRoot
      isOpen={visible}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel();
        }
      }}
    >
      <Dialog data-testid="attach-volume-modal">
        <Header>
          <Text slot="title">Attach Volume to Host</Text>
        </Header>
        <Content>
          <AttachVolumeSelect
            autofill
            onChange={setSelectedHostId}
            selectedHostId={selectedHostId}
            targetAvailabilityZone={targetAvailabilityZone}
          />
          <Body>
            This action will only attach the volume to the host. You will need
            to manually{" "}
            <Link
              href={hostMountVolumeDocumentationUrl}
              isStandalone={false}
              target="_blank"
            >
              mount the volume to the host
            </Link>
          </Body>
          <Disclaimer elementType="p">
            {`Only shows running hosts in zone ${targetAvailabilityZone}.`}
          </Disclaimer>
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            isDisabled={!selectedHostId || loadingAttachVolume}
            onPress={onConfirm}
            slot="close"
            variant="primary"
          >
            Attach
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
