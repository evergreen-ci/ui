import { useId } from "react";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Link } from "@via-ds/components/typography";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { getTaskRoute } from "constants/routes";
import { formatZeroIndexForDisplay } from "utils/numbers";
import { msToDuration } from "utils/string";
import { DurationBar } from "./DurationBar";
import styles from "./TaskDurationTable.module.css";
import { TaskDurationData } from "./types";

interface BaseTaskDurationCellProps {
  comparisonLabel: string;
  maxTimeTaken: number;
  task: TaskDurationData;
}

export const BaseTaskDurationCell: React.FC<BaseTaskDurationCellProps> = ({
  comparisonLabel,
  maxTimeTaken,
  task: { baseTask, displayName },
}) => {
  const descriptionId = useId();

  if (baseTask?.finishTime && baseTask.timeTaken != null) {
    const status =
      taskStatusToCopy[baseTask.displayStatus as TaskStatus] ??
      baseTask.displayStatus;
    const description = `${status}, execution ${formatZeroIndexForDisplay(baseTask.execution)}; ${baseTask.timeTaken / 1000}s`;
    return (
      <DurationBar
        label={
          <>
            <span>{msToDuration(baseTask.timeTaken)}</span>
            <span aria-hidden="true"> · </span>
            <Link
              aria-describedby={descriptionId}
              aria-label={`View ${comparisonLabel.toLowerCase()} task for ${displayName}`}
              href={getTaskRoute(baseTask.id, {
                execution: baseTask.execution,
              })}
            >
              <span title={description}>View task</span>
            </Link>
            <span hidden id={descriptionId}>
              {description}
            </span>
          </>
        }
        maxTimeTaken={maxTimeTaken}
        status={baseTask.displayStatus}
        timeTaken={baseTask.timeTaken}
      />
    );
  }

  return (
    <TooltipRoot>
      <TooltipTrigger>
        <button className={styles.tooltipTrigger} type="button">
          Unavailable
        </button>
      </TooltipTrigger>
      <Tooltip>{getUnavailableReason(baseTask)}</Tooltip>
    </TooltipRoot>
  );
};

const getUnavailableReason = (baseTask: TaskDurationData["baseTask"]) => {
  if (!baseTask) {
    return "No matching task was found for this comparison.";
  }
  if (!baseTask.finishTime) {
    return "The comparison task has not finished.";
  }
  return "The comparison task has no recorded duration.";
};
