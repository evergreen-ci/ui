import { useQuery } from "@apollo/client/react";
import { Skeleton, SkeletonWrapper } from "@via-ds/components";
import { useErrorToast } from "@evg-ui/lib/hooks";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import styles from "./index.module.css";
import { TrendChart } from "./TrendChart";

interface MergeQueueTrendProps {
  projectIdentifier: string;
}

export const MergeQueueTrend: React.FC<MergeQueueTrendProps> = ({
  projectIdentifier,
}) => {
  const { data, error } = useQuery<
    MergeQueueStatsQuery,
    MergeQueueStatsQueryVariables
  >(MERGE_QUEUE_STATS, {
    variables: { projectIdentifier, days: 7 },
    fetchPolicy: "cache-and-network",
  });
  useErrorToast(error, "Error while fetching merge queue trend");

  if (error) {
    return null;
  }
  if (!data) {
    return (
      <Skeleton isLoading>
        <SkeletonWrapper>
          <div className={styles.trendSkeleton} />
        </SkeletonWrapper>
      </Skeleton>
    );
  }
  return <TrendChart days={data.project.mergeQueueStats} />;
};
