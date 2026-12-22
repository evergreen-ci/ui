import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { useVersionAnalytics } from "analytics";
import { MetadataItem, MetadataLabel } from "components/MetadataCard";
import styles from "./SkippedTestsMetadata.module.css";
import { VersionSkippedTestsModal } from "./VersionSkippedTestsModal";

type Props = {
  skippedTestsCount: number;
  testSelectionEnabled: boolean;
  versionId: string;
};

export const SkippedTestsMetadata: React.FC<Props> = ({
  skippedTestsCount,
  testSelectionEnabled,
  versionId,
}) => {
  const { sendEvent } = useVersionAnalytics(versionId);
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (!testSelectionEnabled || skippedTestsCount === 0) {
    return null;
  }

  return (
    <>
      <MetadataItem elementType="div">
        <span
          className={styles.metadataContent}
          data-testid="version-skipped-tests-metadata"
        >
          <span className={styles.summaryRow}>
            <MetadataLabel>Tests skipped by TSS:</MetadataLabel>
            <span
              className={styles.count}
              data-testid="version-skipped-tests-metadata-count"
            >
              {skippedTestsCount}
            </span>
            <InfoSprinkle>
              Tests skipped by TSS across this version&apos;s tasks when they
              ran. This snapshot may differ from what TSS would skip now.
            </InfoSprinkle>
          </span>
          <Button
            aria-haspopup="dialog"
            data-testid="version-skipped-tests-details-button"
            onPress={() => {
              sendEvent({
                name: "Clicked version skipped tests details button",
              });
              setDetailsOpen(true);
            }}
            size="small"
          >
            Details
          </Button>
        </span>
      </MetadataItem>
      {detailsOpen && (
        <VersionSkippedTestsModal
          open={detailsOpen}
          setOpen={setDetailsOpen}
          totalCount={skippedTestsCount}
          versionId={versionId}
        />
      )}
    </>
  );
};
