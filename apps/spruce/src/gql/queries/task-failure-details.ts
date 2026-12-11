import { gql } from "@apollo/client";

export const TASK_FAILURE_DETAILS = gql`
  query TaskFailureDetails($taskId: String!, $execution: Int) {
    task(taskId: $taskId, execution: $execution) {
      id
      details {
        description
        failingCommand
        systemFailureReason
      }
      displayOnly
      execution
      executionTasksFull {
        id
        displayStatus
        execution
      }
    }
  }
`;
