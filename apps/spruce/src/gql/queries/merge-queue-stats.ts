import { gql } from "@apollo/client";

export const MERGE_QUEUE_STATS = gql`
  query MergeQueueStats($projectIdentifier: String!) {
    mergeQueueStats(projectIdentifier: $projectIdentifier) {
      failed
      invalidatedByUpstream
      succeeded
    }
  }
`;
