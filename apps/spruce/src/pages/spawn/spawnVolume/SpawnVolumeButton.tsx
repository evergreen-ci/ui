import { useState } from "react";
import { Disclaimer } from "@via-ds/components/typography";
import { useSpawnAnalytics } from "analytics/spawn/useSpawnAnalytics";
import { PlusButton } from "components/Buttons";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import styles from "./SpawnVolumeButton.module.css";
import { SpawnVolumeModal } from "./SpawnVolumeModal";

interface SpawnVolumeButtonProps {
  maxSpawnableLimit: number;
  volumeLimit: number;
}

export const SpawnVolumeButton: React.FC<SpawnVolumeButtonProps> = ({
  maxSpawnableLimit,
  volumeLimit,
}) => {
  const [openModal, setOpenModal] = useState(false);
  const spawnAnalytics = useSpawnAnalytics();

  const reachedMaxVolumeSize = maxSpawnableLimit === 0;

  return (
    <div className={styles.container}>
      <DisabledButtonTooltip
        isDisabled={reachedMaxVolumeSize}
        reason={`You have reached the max volume limit (${volumeLimit} GiB). Delete some volumes to spawn more.`}
      >
        <PlusButton
          data-testid="spawn-volume-btn"
          isDisabled={reachedMaxVolumeSize}
          onPress={() => {
            setOpenModal(true);
            spawnAnalytics.sendEvent({
              name: "Viewed spawn volume modal",
            });
          }}
        >
          Spawn a volume
        </PlusButton>
      </DisabledButtonTooltip>
      <Disclaimer>Limit {volumeLimit} GiB per User</Disclaimer>
      {openModal && (
        <SpawnVolumeModal
          maxSpawnableLimit={maxSpawnableLimit}
          onCancel={() => setOpenModal(false)}
          visible={openModal}
        />
      )}
    </div>
  );
};
