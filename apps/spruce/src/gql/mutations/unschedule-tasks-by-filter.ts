import { gql } from "@apollo/client";
import { BASE_TASK } from "../fragments/baseTask";

export const UNSCHEDULE_TASKS_BY_FILTER = gql`
  mutation UnscheduleTasksByFilter(
    $versionId: String!
    $filter: TaskFilterOptions!
    $abort: Boolean!
  ) {
    unscheduleTasksByFilter(
      versionId: $versionId
      filter: $filter
      abort: $abort
    ) {
      modifiedTasks {
        ...BaseTask
        canSchedule
        canUnschedule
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
