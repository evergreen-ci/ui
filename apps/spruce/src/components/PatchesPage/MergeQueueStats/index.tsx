import { skipToken, useQuery } from "@apollo/client/react";
import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { Skeleton } from "@via-ds/components/skeleton";
import { Body } from "@via-ds/components/typography";
import { useErrorToast } from "@evg-ui/lib/hooks";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import styles from "./index.module.css";
import { MergeQueueModal } from "./MergeQueueModal";

interface MergeQueueStatsProps {
  projectIdentifier?: string;
}

export const MergeQueueStats: React.FC<MergeQueueStatsProps> = ({
  projectIdentifier,
}) => {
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

  if (!projectIdentifier || (error && !data)) {
    return null;
  }
  const lastDay = data?.project.mergeQueueStats.at(-1);
  const {
    failed = 0,
    invalidatedByUpstream = 0,
    succeeded = 0,
  } = lastDay ?? {};

  return (
    <div className={styles.container} data-testid="merge-queue-stats">
      <Skeleton isLoading={!data && !error}>
        <Body>Merge Queue Stats (24h)</Body>
        <Badge variant={BadgeVariant.Success}>{succeeded} Succeeded</Badge>
        <Badge variant={BadgeVariant.Error}>{failed} Failed</Badge>
        <Badge variant={BadgeVariant.Status}>
          {invalidatedByUpstream} Aborted
        </Badge>
        <MergeQueueModal projectIdentifier={projectIdentifier} />
      </Skeleton>
    </div>
  );
};
