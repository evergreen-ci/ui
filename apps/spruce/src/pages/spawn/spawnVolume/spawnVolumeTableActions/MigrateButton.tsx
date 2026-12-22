import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { TableVolume } from "types/spawn";
import { MigrateVolumeModal } from "./MigrateVolumeModal";

interface Props {
  volume: TableVolume;
}

export const MigrateButton: React.FC<Props> = ({ volume }) => {
  const [openModal, setOpenModal] = useState(false);
  return (
    <>
      <Button
        data-testid={`migrate-btn-${volume.displayName || volume.id}`}
        isDisabled={volume.migrating}
        onPress={() => setOpenModal(true)}
        size="small"
      >
        Migrate
      </Button>
      {openModal && (
        <MigrateVolumeModal
          open={openModal}
          setOpen={setOpenModal}
          volume={volume}
        />
      )}
    </>
  );
};
