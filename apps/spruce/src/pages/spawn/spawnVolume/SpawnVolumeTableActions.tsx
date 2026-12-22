import { TableVolume } from "types/spawn";
import styles from "./SpawnVolumeTableActions.module.css";
import { AttachButton } from "./spawnVolumeTableActions/AttachButton";
import { DeleteVolumeButton } from "./spawnVolumeTableActions/DeleteVolumeButton";
import { EditButton } from "./spawnVolumeTableActions/EditButton";
import { MigrateButton } from "./spawnVolumeTableActions/MigrateButton";
import { UnmountButton } from "./spawnVolumeTableActions/UnmountButton";

interface Props {
  maxSpawnableLimit: number;
  volume: TableVolume;
}

export const SpawnVolumeTableActions: React.FC<Props> = ({
  maxSpawnableLimit,
  volume,
}) => {
  const { displayName, homeVolume, host, id } = volume;
  return (
    <div className={styles.actions}>
      <DeleteVolumeButton
        data-testid={`trash-${displayName || id}`}
        volume={volume}
      />
      {homeVolume && <MigrateButton volume={volume} />}
      {host && !homeVolume && (
        <UnmountButton
          data-testid={`unmount-${displayName || id}`}
          volume={volume}
        />
      )}
      {!host && !homeVolume && (
        <AttachButton
          data-testid={`attach-${displayName || id}`}
          volume={volume}
        />
      )}
      <EditButton
        data-testid={`edit-${displayName || id}`}
        maxSpawnableLimit={maxSpawnableLimit}
        volume={volume}
      />
    </div>
  );
};
