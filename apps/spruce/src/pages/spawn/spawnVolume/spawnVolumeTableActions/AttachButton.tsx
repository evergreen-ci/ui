import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { TableVolume } from "types/spawn";
import { AttachVolumeModal } from "./AttachVolumeModal";

interface Props {
  volume: TableVolume;
}

export const AttachButton: React.FC<Props> = ({ volume }) => {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      <Button
        data-testid={`attach-btn-${volume.displayName || volume.id}`}
        isDisabled={volume.migrating}
        onPress={() => setOpenModal(true)}
        size="small"
      >
        Attach
      </Button>
      <AttachVolumeModal
        onCancel={() => setOpenModal(false)}
        visible={openModal}
        volume={volume}
      />
    </>
  );
};
