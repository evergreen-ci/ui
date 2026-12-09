import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import pluralize from "pluralize";
import { isFailedTaskStatus } from "utils/statuses";
import { parseFailingCommand } from "./parseFailingCommand";

interface FailureDetailsTooltipProps {
  children: React.ReactNode;
  details?: {
    description?: string | null;
    failingCommand?: string | null;
    systemFailureReason?: string | null;
  } | null;
  executionTaskStatuses?: string[] | null;
  status?: string | null;
}

/**
 * Wraps a status badge with a tooltip describing where the task failed.
 * @param props - React props passed to the component
 * @param props.children - the status badge
 * @param props.details - the task's end details
 * @param props.executionTaskStatuses - set for display tasks to summarize execution tasks instead
 * @param props.status - the task's display status; only failed statuses show a tooltip
 * @returns the badge with a failure tooltip
 */
export const FailureDetailsTooltip: React.FC<FailureDetailsTooltipProps> = ({
  children,
  details,
  executionTaskStatuses,
  status,
}) => {
  const content = getContent(details, executionTaskStatuses, status);

  return (
    <TooltipRoot align="start" isDisabled={!content} side="top">
      <TooltipTrigger>
        <span>{children}</span>
      </TooltipTrigger>
      <Tooltip>
        <div data-testid="failure-details-tooltip">{content}</div>
      </Tooltip>
    </TooltipRoot>
  );
};

const getContent = (
  details: FailureDetailsTooltipProps["details"],
  executionTaskStatuses: FailureDetailsTooltipProps["executionTaskStatuses"],
  status: FailureDetailsTooltipProps["status"],
): React.ReactNode => {
  // A running display task can already have failed execution tasks.
  if (!isFailedTaskStatus(status ?? undefined)) {
    return null;
  }
  if (executionTaskStatuses) {
    return getExecutionTasksSummary(executionTaskStatuses);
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
