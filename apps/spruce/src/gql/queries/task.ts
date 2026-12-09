import { gql } from "@apollo/client";
import { ANNOTATION } from "../fragments/annotation";
import { BASE_TASK } from "../fragments/baseTask";
import { UPSTREAM_PROJECT_HASH } from "../fragments/upstreamProjectHash";

export const TASK = gql`
  query Task($taskId: String!, $execution: Int) {
    task(taskId: $taskId, execution: $execution) {
      ...BaseTask
      aborted
      abortInfo {
        buildVariantDisplayName
        newVersion
        prClosed
        taskDisplayName
        taskID
        user
      }
      activatedBy
      activatedTime
      ami
      annotation {
        ...Annotation
      }
      baseTask {
        id
        displayStatus
        execution
        revision
        status
        timeTaken
        versionMetadata: version {
          ...UpstreamProjectHash
          id
          revision
        }
      }
      blocked
      buildId
      canAbort
      canDisable
      canModifyAnnotation
      canOverrideDependencies
      canRestart
      canSchedule
      canSetPriority
      canUnschedule
      completedBy
      dependsOn {
        buildVariant
        metStatus
        name
        requiredStatus
        taskId
      }
      details {
        description
        diskDevices
        failingCommand
        failureMetadataTags
        oomTracker {
          detected
          pids
        }
        otherFailingCommands {
          failureMetadataTags
          fullDisplayName
        }
        status
        systemFailureReason
        timedOut
        timeoutType
        traceID
        type
      }
      displayOnly
      displayTask {
        id
        displayName
        execution
      }
      distroId
      errors
      estimatedStart
      executionPlatform
      executionTasksFull {
        ...BaseTask
        id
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
        finishTime
        project {
          id
          identifier
        }
        reviewed @client
        startTime
      }
      expectedDuration
      files {
        fileCount
      }
      finishTime
      generatedBy
      generatedByName
      hostId
      imageId
      ingestTime
      invalidatedByUpstream
      isVirtual
      latestExecution
      logs {
        agentLogLink
        allLogLink
        systemLogLink
        taskLogLink
      }
      minQueuePosition
      order
      patchNumber
      priority
      project {
        id
        enabled
        identifier
        owner
        repo
        testSelection {
          allowed
          quarantineJiraTicketsRequired
        }
      }
      quarantinedTestsSkippedCount
      requester
      resetWhenFinished
      reviewed @client
      spawnHostLink
      startTime
      status
      stepbackInfo {
        lastFailingStepbackTaskId
        lastPassingStepbackTaskId
        nextStepbackTaskId
        previousStepbackTaskId
      }
      tags
      taskCost {
        adjustedEBSStorageCost
        adjustedEBSThroughputCost
        adjustedEC2Cost
        adjustedEngFlowCost
        adjustedS3ArtifactPutCost
        adjustedS3ArtifactStorageCost
        adjustedS3LogPutCost
        adjustedS3LogStorageCost
        total
      }
      testSelectionEnabled
      timeTaken
      versionMetadata: version {
        ...UpstreamProjectHash
        id
        isPatch
        message
        order
        projectMetadata: project {
          id
          identifier
        }
        revision
        user {
          displayName
          userId: id
        }
      }
    }
  }
  ${BASE_TASK}
  ${ANNOTATION}
  ${UPSTREAM_PROJECT_HASH}
`;
