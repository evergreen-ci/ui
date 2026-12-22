import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useSpawnAnalytics } from "analytics";
import {
  FormState,
  formToGql,
  getFormSchema,
  useLoadFormData,
} from "components/Spawn/spawnVolumeModal";
import { SpruceForm } from "components/SpruceForm";
import {
  SpawnVolumeMutation,
  SpawnVolumeMutationVariables,
} from "gql/generated/types";
import { SPAWN_VOLUME } from "gql/mutations";
import { HostStatus } from "types/host";

interface SpawnVolumeModalProps {
  visible: boolean;
  onCancel: () => void;
  maxSpawnableLimit: number;
}

export const SpawnVolumeModal: React.FC<SpawnVolumeModalProps> = ({
  maxSpawnableLimit,
  onCancel,
  visible,
}) => {
  const spawnAnalytics = useSpawnAnalytics();
  const dispatchToast = useToastContext();

  const [spawnVolumeMutation, { loading: loadingSpawnVolume }] = useMutation<
    SpawnVolumeMutation,
    SpawnVolumeMutationVariables
  >(SPAWN_VOLUME, {
    onCompleted() {
      dispatchToast.success("Successfully spawned volume");
      onCancel();
    },
    onError(err) {
      dispatchToast.error(
        `There was an error while spawning your volume: ${err.message}`,
      );
      onCancel();
    },
    refetchQueries: ["MyVolumes"],
  });

  const spawnVolume = () => {
    const mutationInput = formToGql({ formData: formState });
    spawnAnalytics.sendEvent({
      name: "Created a volume",
      "volume.type": mutationInput.type,
      "volume.size": mutationInput.size,
      "volume.is_unexpirable": mutationInput.noExpiration || false,
    });
    spawnVolumeMutation({
      variables: { spawnVolumeInput: mutationInput },
    });
  };

  const {
    availabilityZones,
    disableExpirationCheckbox,
    hosts,
    loadingFormData,
    noExpirationCheckboxTooltip,
    types,
  } = useLoadFormData();

  const [canSubmit, setCanSubmit] = useState(true);
  const [formState, setFormState] = useState<FormState>({});

  const availableHosts = hosts
    .filter(
      ({ availabilityZone, status }) =>
        availabilityZone ===
          formState?.requiredVolumeInformation?.availabilityZone &&
        (status === HostStatus.Running || status === HostStatus.Stopped),
    )
    .map(({ displayName, id }) => ({ id, displayName: displayName || id }))
    .sort((a, b) => a.displayName.localeCompare(b.displayName));

  const { schema, uiSchema } = getFormSchema({
    maxSpawnableLimit,
    availabilityZones,
    types,
    hosts: availableHosts,
    disableExpirationCheckbox,
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    noExpirationCheckboxTooltip,
  });

  if (loadingFormData) {
    return null;
  }

  return (
    <DialogRoot
      isOpen={visible}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel();
        }
      }}
    >
      <Dialog data-testid="spawn-volume-modal">
        <Header>
          <Text slot="title">Spawn New Volume</Text>
        </Header>
        <Content isScrollable>
          <SpruceForm
            formData={formState}
            onChange={({ errors, formData }) => {
              setFormState(formData);
              setCanSubmit(errors.length === 0);
            }}
            schema={schema}
            uiSchema={uiSchema}
          />
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            isDisabled={loadingSpawnVolume || !canSubmit}
            onPress={spawnVolume}
            variant="primary"
          >
            {loadingSpawnVolume ? "Spawning volume" : "Spawn"}
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
};
