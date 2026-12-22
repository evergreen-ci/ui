import { Button } from "@via-ds/components/button";
import { ColorScheme, Size } from "@via-ds/components/types";
import pluralize from "pluralize";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { TaskError, TaskFilterOptions } from "gql/generated/types";
import { SelectedMode, SelectionState } from "pages/version/TaskSelection";
import styles from "./ScheduleTasks/styles.module.css";

interface BulkOperationResult {
  modifiedTasks: unknown[];
  taskErrors: TaskError[];
}

const OPERATION_LABELS = {
  schedule: { failure: "schedule", success: "Scheduled" },
  unschedule: { failure: "unschedule", success: "Unscheduled" },
  unscheduleAndAbort: {
    failure: "unschedule and abort",
    success: "Unscheduled and aborted",
  },
} as const;

export interface BulkOperationHandlers {
  byFilter: (variables: {
    filter: TaskFilterOptions;
    versionId: string;
  }) => void;
  byIds: (variables: { taskIds: string[] }) => void;
}

export const runBulkOperation = (
  taskSelection: SelectionState | null,
  versionId: string,
  { byFilter, byIds }: BulkOperationHandlers,
) => {
  if (taskSelection === null) {
    return;
  }
  if (taskSelection.mode === SelectedMode.Include) {
    byIds({ taskIds: Array.from(taskSelection.taskIds) });
  } else {
    byFilter({
      versionId,
      filter: {
        ...taskSelection.filter,
        excludeTaskIds: Array.from(taskSelection.excludedIds),
      },
    });
  }
};

interface UseBulkTaskResultProps {
  openErrorModal: () => void;
  operation: keyof typeof OPERATION_LABELS;
  selectTasks: (taskIds: string[]) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
}

export const useBulkTaskResult = ({
  openErrorModal,
  operation,
  selectTasks,
  setTaskErrors,
}: UseBulkTaskResultProps) => {
  const dispatchToast = useToastContext();
  const { failure, success } = OPERATION_LABELS[operation];

  const onError = (err: Error) => {
    dispatchToast.error(`Unable to ${failure} tasks: ${err.message}`);
  };

  const onCompleted = ({ modifiedTasks, taskErrors }: BulkOperationResult) => {
    if (modifiedTasks.length > 0) {
      dispatchToast.success(
        `${success} ${modifiedTasks.length} ${pluralize("task", modifiedTasks.length)}`,
      );
    }
    if (taskErrors.length > 0) {
      selectTasks(taskErrors.map(({ taskId }) => taskId)); // Keep failed tasks selected.
      setTaskErrors(taskErrors);
      dispatchToast.warning(
        <div className={styles.warningToast}>
          <span>
            {`Unable to ${failure} ${taskErrors.length} ${pluralize("task", taskErrors.length)}`}
          </span>
          {/* The toast is always dark, so the button doesn't get the right color mode. Fix this in Via */}
          <Button
            colorScheme={ColorScheme.Dark}
            onPress={openErrorModal}
            size={Size.Small}
          >
            View details
          </Button>
        </div>,
      );
    } else {
      selectTasks([]);
    }
  };

  return { onCompleted, onError };
};
