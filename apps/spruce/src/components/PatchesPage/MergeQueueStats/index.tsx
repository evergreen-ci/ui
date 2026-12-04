import { useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import {
  Badge,
  BadgeVariant,
  Body,
  Button,
  Skeleton,
  SkeletonWrapper,
} from "@via-ds/components";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { DisplayModal } from "components/DisplayModal";
import { DEFAULT_POLL_INTERVAL } from "constants/index";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import { usePolling } from "hooks";
import styles from "./index.module.css";
import { MergeQueueTrend } from "./MergeQueueTrend";

interface MergeQueueStatsProps {
  projectIdentifier?: string;
}

export const MergeQueueStats: React.FC<MergeQueueStatsProps> = ({
  projectIdentifier,
}) => {
  const [isTrendOpen, setIsTrendOpen] = useState(false);
  const { data, error, loading, refetch, startPolling, stopPolling } = useQuery<
    MergeQueueStatsQuery,
    MergeQueueStatsQueryVariables
  >(
    MERGE_QUEUE_STATS,
    projectIdentifier
      ? {
          variables: { projectIdentifier, days: 1 },
          fetchPolicy: "cache-and-network",
          pollInterval: DEFAULT_POLL_INTERVAL,
        }
      : skipToken,
  );
  useErrorToast(error, "Error while fetching merge queue stats");
  usePolling<MergeQueueStatsQuery, MergeQueueStatsQueryVariables>({
    startPolling,
    stopPolling,
    refetch,
  });

  const lastDay = data?.project.mergeQueueStats.at(-1);
  if (!projectIdentifier || (!lastDay && !loading)) {
    return null;
  }
  const {
    failed = 0,
    invalidatedByUpstream = 0,
    succeeded = 0,
  } = lastDay ?? {};

  return (
    <div className={styles.container} data-testid="merge-queue-stats">
      <Skeleton isLoading={!lastDay}>
        <Body>Last 24 hours</Body>
        <Badge variant={BadgeVariant.Success}>{succeeded} Succeeded</Badge>
        <Badge variant={BadgeVariant.Error}>{failed} Failed</Badge>
        <Badge variant={BadgeVariant.Status}>
          {invalidatedByUpstream} Invalidated by upstream
        </Badge>
        <SkeletonWrapper>
          <Button
            data-testid="merge-queue-trend-button"
            onPress={() => setIsTrendOpen(true)}
            size="small"
          >
            Last 7 days
          </Button>
        </SkeletonWrapper>
      </Skeleton>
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
