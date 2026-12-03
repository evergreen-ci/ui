import { gql } from "@apollo/client";

export const MERGE_QUEUE_STATS_TREND = gql`
  query MergeQueueStatsTrend($projectIdentifier: String!) {
    project(projectIdentifier: $projectIdentifier) {
      id
      mergeQueueDailyStats {
        failed
        invalidatedByUpstream
        succeeded
      }
    }
  }
`;
