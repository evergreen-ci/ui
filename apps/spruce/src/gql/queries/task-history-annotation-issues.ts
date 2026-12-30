import { gql } from "@apollo/client";

// Issue fields mirror the Annotation fragment used by the Task query so both
// queries can share cached annotation data without triggering refetches.
export const TASK_HISTORY_ANNOTATION_ISSUES = gql`
  query TaskHistoryAnnotationIssues($taskId: String!, $execution: Int) {
    task(taskId: $taskId, execution: $execution) {
      id
      annotation {
        id
        issues {
          issueKey
          source {
            author
            requester
            time
          }
          url
        }
      }
      execution
    }
  }
`;
