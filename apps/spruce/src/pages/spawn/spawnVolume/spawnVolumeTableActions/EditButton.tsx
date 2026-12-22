import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { TableVolume } from "types/spawn";
import { EditVolumeModal } from "./EditVolumeModal";

interface Props {
  maxSpawnableLimit: number;
  volume: TableVolume;
}

export const EditButton: React.FC<Props> = ({ maxSpawnableLimit, volume }) => {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      <Button
        data-testid={`edit-btn-${volume.displayName || volume.id}`}
        isDisabled={volume.migrating}
        onPress={() => setOpenModal(true)}
        size="small"
      >
        Edit
      </Button>
      {openModal && (
        <EditVolumeModal
          maxSpawnableLimit={maxSpawnableLimit}
          onCancel={() => setOpenModal(false)}
          visible={openModal}
          volume={volume}
        />
      )}
    </>
  );
};
