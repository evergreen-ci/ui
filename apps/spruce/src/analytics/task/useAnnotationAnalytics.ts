import { skipToken, useQuery } from "@apollo/client/react";
import { useParams } from "react-router-dom";
import { useAnalyticsRoot } from "@evg-ui/lib/analytics/hooks";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { AnalyticsIdentifier } from "analytics/types";
import { slugs } from "constants/routes";
import {
  TaskAnalyticsQuery,
  TaskAnalyticsQueryVariables,
  TaskTestCountQuery,
  TaskTestCountQueryVariables,
} from "gql/generated/types";
import { TASK_ANALYTICS, TASK_TEST_COUNT } from "gql/queries";
import { useProjectBuildBaronSettings } from "hooks";
import { RequiredQueryParams } from "types/task";

type Action =
  | { name: "Clicked Jira ticket summary link" }
  | { name: "Created build baron ticket" }
  | { name: "Saved annotation note" }
  | {
      name: "Clicked move annotation button";
      type: "Issue" | "Suspected Issue";
    }
  | {
      name: "Clicked annotation link";
      target: "Jira ticket link";
    }
  | {
      name: "Deleted annotation";
      "annotation.type": "Issue" | "Suspected Issue";
    }
  | {
      name: "Created task annotation";
      "annotation.type": "Issue" | "Suspected Issue";
    };

export const useAnnotationAnalytics = () => {
  const { [slugs.taskId]: taskId } = useParams();
  const [execution] = useQueryParam(RequiredQueryParams.Execution, 0);

  const { data: taskData } = useQuery<
    TaskAnalyticsQuery,
    TaskAnalyticsQueryVariables
  >(
    TASK_ANALYTICS,
    taskId
      ? {
          variables: { taskId, execution },
          errorPolicy: "all",
          fetchPolicy: "cache-first",
        }
      : skipToken,
  );

  const { data: taskTestCountData } = useQuery<
    TaskTestCountQuery,
    TaskTestCountQueryVariables
  >(TASK_TEST_COUNT, {
    variables: {
      taskId: taskId || "",
      execution: execution,
    },
    fetchPolicy: "cache-first",
  });
  const { failedTestCount } = taskTestCountData?.task || {};

  const {
    displayName,
    displayStatus,
    latestExecution,
    project,
    requester = "",
    status: taskStatus,
    versionMetadata: { isPatch } = { isPatch: false },
  } = taskData?.task || {};
  const { id: projectId, identifier } = project || {};
  const isLatestExecution = latestExecution === execution;

  const { buildBaronConfigured } = useProjectBuildBaronSettings({ projectId });

  return useAnalyticsRoot<Action, AnalyticsIdentifier>("Annotations", {
    "task.display_status": displayStatus || "",
    "task.execution": execution,
    "task.failed_test_count": failedTestCount ?? 0,
    "task.id": taskId || "",
    "task.is_latest_execution": isLatestExecution,
    "task.name": displayName || "",
    "task.project.identifier": identifier || "",
    "task.status": taskStatus || "",
    "version.is_patch": isPatch,
    "version.requester": requester,
    "task.build_baron_configured": buildBaronConfigured,
  });
};
