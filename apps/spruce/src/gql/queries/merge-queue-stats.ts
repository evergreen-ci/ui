import { gql } from "@apollo/client";

export const MERGE_QUEUE_STATS = gql`
  query MergeQueueStats($projectIdentifier: String!) {
    project(projectIdentifier: $projectIdentifier) {
      id
      mergeQueueDailyStats {
        computedAt
        days {
          failed
          invalidatedByUpstream
          succeeded
        }
      }
    }
  }
`;
