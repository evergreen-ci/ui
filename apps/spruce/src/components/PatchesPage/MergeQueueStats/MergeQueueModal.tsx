import { useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { DisplayModal } from "components/DisplayModal";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import styles from "./index.module.css";
import { TrendChart } from "./TrendChart";

interface MergeQueueModalProps {
  projectIdentifier: string;
}

export const MergeQueueModal: React.FC<MergeQueueModalProps> = ({
  projectIdentifier,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useQuery<
    MergeQueueStatsQuery,
    MergeQueueStatsQueryVariables
  >(
    MERGE_QUEUE_STATS,
    isOpen
      ? {
          variables: { projectIdentifier, days: 7 },
          fetchPolicy: "cache-and-network",
        }
      : skipToken,
  );
  useErrorToast(error, "Error while fetching merge queue trend");

  return (
    <>
      <SkeletonWrapper>
        <Button
          data-testid="merge-queue-trend-button"
          onPress={() => setIsOpen(true)}
          size="small"
        >
          Last 7 days
        </Button>
      </SkeletonWrapper>
      {/* Keep the modal out of the stats row's loading skeleton. */}
      <Skeleton isLoading={false}>
        <DisplayModal
          data-testid="merge-queue-trend-modal"
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          size="large"
          title="Merge queue, last 7 days"
        >
          {!error &&
            (data ? (
              <TrendChart days={data.project.mergeQueueStats} />
            ) : (
              <Skeleton isLoading>
                <SkeletonWrapper>
                  <div className={styles.trendChart} />
                </SkeletonWrapper>
              </Skeleton>
            ))}
        </DisplayModal>
      </Skeleton>
    </>
  );
};
