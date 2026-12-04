import { useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import {
  Badge,
  BadgeVariant,
  Body,
  Button,
  Disclaimer,
} from "@via-ds/components";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { DisplayModal } from "components/DisplayModal";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import styles from "./index.module.css";
import { MergeQueueTrend } from "./MergeQueueTrend";

interface MergeQueueStatsProps {
  projectIdentifier?: string;
}

export const MergeQueueStats: React.FC<MergeQueueStatsProps> = ({
  projectIdentifier,
}) => {
  const [isTrendOpen, setIsTrendOpen] = useState(false);
  const { data, error } = useQuery<
    MergeQueueStatsQuery,
    MergeQueueStatsQueryVariables
  >(
    MERGE_QUEUE_STATS,
    projectIdentifier
      ? {
          variables: { projectIdentifier, days: 1 },
          fetchPolicy: "cache-and-network",
        }
      : skipToken,
  );
  useErrorToast(error, "Error while fetching merge queue stats");

  const lastDay = data?.project.mergeQueueStats.at(-1);
  if (!projectIdentifier || !lastDay) {
    return null;
  }
  const { failed, invalidatedByUpstream, succeeded } = lastDay;

  return (
    <div className={styles.container} data-testid="merge-queue-stats">
      <Body>Last 24 hours</Body>
      <Badge variant={BadgeVariant.Success}>{succeeded} Succeeded</Badge>
      <Badge variant={BadgeVariant.Error}>{failed} Failed</Badge>
      <Badge variant={BadgeVariant.Status}>
        {invalidatedByUpstream} Invalidated by upstream
      </Badge>
      <Button
        data-testid="merge-queue-trend-button"
        onPress={() => setIsTrendOpen(true)}
        size="small"
      >
        Last 7 days
      </Button>
      <Disclaimer>Refresh for new stats</Disclaimer>
      <DisplayModal
        data-testid="merge-queue-trend-modal"
        isOpen={isTrendOpen}
        onOpenChange={setIsTrendOpen}
        size="large"
        title="Merge queue, last 7 days"
      >
        {isTrendOpen && (
          <MergeQueueTrend projectIdentifier={projectIdentifier} />
        )}
      </DisplayModal>
    </div>
  );
};
