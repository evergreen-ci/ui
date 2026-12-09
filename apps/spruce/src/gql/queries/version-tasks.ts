import { gql } from "@apollo/client";

export const VERSION_TASKS = gql`
  query VersionTasks(
    $versionId: String!
    $taskFilterOptions: TaskFilterOptions!
    $includeNeverActivatedTasks: Boolean
  ) {
    version(versionId: $versionId) {
      id
      isPatch
      taskCount(
        options: { includeNeverActivatedTasks: $includeNeverActivatedTasks }
      )
      tasks(options: $taskFilterOptions) {
        count
        data {
          id
          aborted
          baseTask {
            id
            details {
              description
              failingCommand
              systemFailureReason
            }
            displayOnly
            displayStatus
            execution
            executionTasksFull {
              id
              displayStatus
              execution
            }
            prevTaskCompleted(
              prevTaskOptions: { skipOnParentCompleted: true }
            ) {
              id
              displayStatus
              execution
              finishTime
            }
            status
          }
          blocked
          buildVariant
          buildVariantDisplayName
          dependsOn {
            name
          }
          details {
            description
            failingCommand
            systemFailureReason
          }
          displayName
          displayOnly
          displayStatus
          errors
          execution
          executionTasksFull {
            id
            baseTask {
              id
              details {
                description
                failingCommand
                systemFailureReason
              }
              displayOnly
              displayStatus
              execution
              prevTaskCompleted(
                prevTaskOptions: { skipOnParentCompleted: true }
              ) {
                id
                displayStatus
                execution
                finishTime
              }
              status
            }
            buildVariant
            buildVariantDisplayName
            details {
              description
              failingCommand
              systemFailureReason
            }
            displayName
            displayStatus
            execution
            project {
              id
              identifier
            }
            reviewed @client
          }
          project {
            id
            identifier
          }
          reviewed @client
        }
      }
    }
  }
`;
