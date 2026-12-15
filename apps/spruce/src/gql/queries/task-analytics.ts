import { gql } from "@apollo/client";

export const TASK_ANALYTICS = gql`
  query TaskAnalytics($taskId: String!, $execution: Int) {
    task(taskId: $taskId, execution: $execution) {
      id
      buildVariant
      displayName
      displayStatus
      execution
      latestExecution
      project {
        id
        identifier
      }
      requester
      startTime
      status
      versionMetadata: version {
        id
        isPatch
      }
    }
  }
`;
