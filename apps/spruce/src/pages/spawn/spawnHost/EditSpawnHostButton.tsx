import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { useSpawnAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { EditSpawnHostModal } from "pages/spawn/spawnHost/index";
import { HostStatus } from "types/host";
import { MyHost } from "types/spawn";

interface EditSpawnHostButtonProps {
  host: MyHost;
}
export const EditSpawnHostButton: React.FC<EditSpawnHostButtonProps> = ({
  host,
}) => {
  const [openModal, setOpenModal] = useState(false);
  const spawnAnalytics = useSpawnAnalytics();
  const canEditSpawnHost =
    host.status === HostStatus.Stopped || host.status === HostStatus.Running;
  return (
    <>
      <DisabledButtonTooltip
        isDisabled={!canEditSpawnHost}
        reason={`Can only edit a spawn host when the status is ${HostStatus.Stopped} or ${HostStatus.Running}`}
      >
        <Button
          data-testid="edit-host-button"
          isDisabled={!canEditSpawnHost}
          onPress={() => {
            setOpenModal(true);
            spawnAnalytics.sendEvent({
              name: "Viewed edit spawn host modal",
              "host.id": host.id,
              "host.status": host.status,
            });
          }}
          size="small"
        >
          Edit
        </Button>
      </DisabledButtonTooltip>
      <EditSpawnHostModal
        key={host.id}
        host={host}
        onCancel={() => setOpenModal(false)}
        visible={openModal}
      />
    </>
  );
};
