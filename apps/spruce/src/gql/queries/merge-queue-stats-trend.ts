import { gql } from "@apollo/client";

export const MERGE_QUEUE_STATS_TREND = gql`
  query MergeQueueStatsTrend(
    $projectIdentifier: String!
    $s0: Time!
    $e0: Time!
    $s1: Time!
    $e1: Time!
    $s2: Time!
    $e2: Time!
    $s3: Time!
    $e3: Time!
    $s4: Time!
    $e4: Time!
    $s5: Time!
    $e5: Time!
    $s6: Time!
    $e6: Time!
  ) {
    project(projectIdentifier: $projectIdentifier) {
      id
      d0: mergeQueueStats(startTime: $s0, endTime: $e0) {
        failed
        invalidatedByUpstream
        succeeded
      }
      d1: mergeQueueStats(startTime: $s1, endTime: $e1) {
        failed
        invalidatedByUpstream
        succeeded
      }
      d2: mergeQueueStats(startTime: $s2, endTime: $e2) {
        failed
        invalidatedByUpstream
        succeeded
      }
      d3: mergeQueueStats(startTime: $s3, endTime: $e3) {
        failed
        invalidatedByUpstream
        succeeded
      }
      d4: mergeQueueStats(startTime: $s4, endTime: $e4) {
        failed
        invalidatedByUpstream
        succeeded
      }
      d5: mergeQueueStats(startTime: $s5, endTime: $e5) {
        failed
        invalidatedByUpstream
        succeeded
      }
      d6: mergeQueueStats(startTime: $s6, endTime: $e6) {
        failed
        invalidatedByUpstream
        succeeded
      }
    }
  }
`;
