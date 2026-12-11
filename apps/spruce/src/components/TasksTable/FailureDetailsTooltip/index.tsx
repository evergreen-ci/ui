import { useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import pluralize from "pluralize";
import {
  TaskFailureDetailsQuery,
  TaskFailureDetailsQueryVariables,
} from "gql/generated/types";
import { TASK_FAILURE_DETAILS } from "gql/queries";
import { isFailedTaskStatus } from "utils/statuses";
import { parseFailingCommand } from "./parseFailingCommand";

interface FailureDetailsTooltipProps {
  children: React.ReactNode;
  execution: number;
  status: string;
  taskId: string;
}

/**
 * Wraps a status badge with a tooltip describing where the task failed. Details are fetched on hover.
 * @param props - React props passed to the component
 * @param props.children - the status badge
 * @param props.execution - the task's execution
 * @param props.status - the task's display status; only failed statuses show a tooltip
 * @param props.taskId - the task's ID
 * @returns the badge with a failure tooltip
 */
export const FailureDetailsTooltip: React.FC<FailureDetailsTooltipProps> = ({
  children,
  execution,
  status,
  taskId,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const isFailed = isFailedTaskStatus(status);

  const { data, error, loading } = useQuery<
    TaskFailureDetailsQuery,
    TaskFailureDetailsQueryVariables
  >(
    TASK_FAILURE_DETAILS,
    isOpen && isFailed ? { variables: { taskId, execution } } : skipToken,
  );

  const getContent = () => {
    if (loading) {
      return "Loading…";
    }
    if (error || !data?.task) {
      return "Unable to load failure details";
    }
    return getFailureDetails(data.task);
  };

  return (
    <TooltipRoot
      align="start"
      isDisabled={!isFailed}
      onOpenChange={setIsOpen}
      side="top"
    >
      <TooltipTrigger>
        <span>{children}</span>
      </TooltipTrigger>
      <Tooltip>
        <div data-testid="failure-details-tooltip">{getContent()}</div>
      </Tooltip>
    </TooltipRoot>
  );
};

const getFailureDetails = ({
  details,
  displayOnly,
  executionTasksFull,
}: NonNullable<TaskFailureDetailsQuery["task"]>): React.ReactNode => {
  const executionTasksSummary = displayOnly
    ? getExecutionTasksSummary(
        executionTasksFull?.map(({ displayStatus }) => displayStatus) ?? [],
      )
    : null;
  if (executionTasksSummary) {
    return executionTasksSummary;
  }
  if (details?.systemFailureReason) {
    return details.systemFailureReason;
  }
  // Matches the task page, which may record the failing step only in the description.
  const { command, location } = parseFailingCommand(
    details?.description || details?.failingCommand || "",
  );
  if (command || location) {
    return (
      <>
        {location && <b>{location}</b>}
        {location && command && <br />}
        {command && <code>{command}</code>}
      </>
    );
  }
  return "Failing step not recorded";
};

const getExecutionTasksSummary = (statuses: string[]): string | null => {
  const failedCount = statuses.filter((s) => isFailedTaskStatus(s)).length;
  if (failedCount === 0) {
    return null;
  }
  return `${failedCount} of ${pluralize("execution task", statuses.length, true)} failed`;
};
