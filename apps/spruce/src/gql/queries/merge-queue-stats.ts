import { gql } from "@apollo/client";

export const MERGE_QUEUE_STATS = gql`
  query MergeQueueStats($projectIdentifier: String!, $days: Int!) {
    project(projectIdentifier: $projectIdentifier) {
      id
      mergeQueueStats(days: $days) {
        failed
        invalidatedByUpstream
        succeeded
      }
    }
  }
`;
