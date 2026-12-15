import { gql } from "@apollo/client";

export const UNSCHEDULE_TASKS_BY_IDS = gql`
  mutation UnscheduleTasksByIds($taskIds: [String!]!, $abort: Boolean!) {
    unscheduleTasksByIds(taskIds: $taskIds, abort: $abort) {
      modifiedTasks {
        id
        canSchedule
        canUnschedule
        displayStatus
        execution
        status
      }
      taskErrors {
        reason
        taskId
      }
    }
  }
`;
