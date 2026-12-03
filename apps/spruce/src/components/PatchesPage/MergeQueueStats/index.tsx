import { skipToken, useQuery } from "@apollo/client/react";
import { Badge, BadgeVariant, Body } from "@via-ds/components";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { DEFAULT_POLL_INTERVAL } from "constants/index";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import { usePolling } from "hooks";
import styles from "./index.module.css";

interface MergeQueueStatsProps {
  projectIdentifier?: string;
}

export const MergeQueueStats: React.FC<MergeQueueStatsProps> = ({
  projectIdentifier,
}) => {
  const { data, error, refetch, startPolling, stopPolling } = useQuery<
    MergeQueueStatsQuery,
    MergeQueueStatsQueryVariables
  >(
    MERGE_QUEUE_STATS,
    projectIdentifier
      ? {
          variables: { projectIdentifier },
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

  if (!data) {
    return null;
  }

  const { failed, invalidatedByUpstream, succeeded } =
    data.project.mergeQueueStats;

  return (
    <div className={styles.container} data-testid="merge-queue-stats">
      <Body>Last 24 hours</Body>
      <Badge variant={BadgeVariant.Success}>{succeeded} Succeeded</Badge>
      <Badge variant={BadgeVariant.Error}>{failed} Failed</Badge>
      <Badge variant={BadgeVariant.Status}>
        {invalidatedByUpstream} Invalidated by upstream
      </Badge>
    </div>
  );
};
