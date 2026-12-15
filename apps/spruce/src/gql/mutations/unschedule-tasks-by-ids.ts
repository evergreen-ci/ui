import { gql } from "@apollo/client";
import { BASE_TASK } from "../fragments/baseTask";

export const UNSCHEDULE_TASKS_BY_IDS = gql`
  mutation UnscheduleTasksByIds($taskIds: [String!]!, $abort: Boolean!) {
    unscheduleTasksByIds(taskIds: $taskIds, abort: $abort) {
      modifiedTasks {
        ...BaseTask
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
  ${BASE_TASK}
`;
