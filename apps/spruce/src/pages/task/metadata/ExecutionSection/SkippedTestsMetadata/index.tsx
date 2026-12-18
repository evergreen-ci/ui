import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import pluralize from "pluralize";
import { useTaskAnalytics } from "analytics";
import { MetadataItem, MetadataLabel } from "components/MetadataCard";
import { SkippedTestsDetails } from "./SkippedTestsDetails";
import styles from "./SkippedTestsMetadata.module.css";

type Props = {
  count: number;
  execution: number;
  latestExecution: number;
  taskId: string;
  testSelectionEnabled: boolean;
  versionId: string;
};

export const SkippedTestsMetadata: React.FC<Props> = ({
  count,
  execution,
  latestExecution,
  taskId,
  testSelectionEnabled,
  versionId,
}) => {
  const { sendEvent } = useTaskAnalytics();
  const [detailsOpen, setDetailsOpen] = useState(false);

  // A zero count is only meaningful as a trust signal when test selection
  // actually ran on this task.
  if (count === 0 && !testSelectionEnabled) {
    return null;
  }

  const detailsAvailable = count > 0 && execution === latestExecution;

  return (
    <>
      <MetadataItem elementType="div">
        <span
          className={styles.metadataContent}
          data-testid="skipped-tests-metadata"
        >
          <span className={styles.summaryRow}>
            <MetadataLabel>Tests skipped by TSS:</MetadataLabel>
            <span
              className={styles.count}
              data-testid="skipped-tests-metadata-count"
            >
              {count} {pluralize("test", count)}
            </span>
            <InfoSprinkle>
              Tests skipped by TSS when this execution ran. This snapshot may
              differ from what TSS would skip now.
              {execution !== latestExecution &&
                " Test names are only available for the latest execution."}
            </InfoSprinkle>
          </span>
          {detailsAvailable && (
            <Button
              onPress={() => {
                sendEvent({
                  name: "Clicked skipped tests details button",
                });
                setDetailsOpen(true);
              }}
              size="small"
            >
              Details
            </Button>
          )}
        </span>
      </MetadataItem>
      {detailsAvailable && detailsOpen && (
        <SkippedTestsDetails
          count={count}
          execution={execution}
          setOpen={setDetailsOpen}
          taskId={taskId}
          versionId={versionId}
        />
      )}
    </>
  );
};
