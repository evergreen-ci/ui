import { Button, Size } from "@via-ds/components";
import { ColorScheme } from "@via-ds/components/types";
import pluralize from "pluralize";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { TaskError } from "gql/generated/types";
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

interface UseBulkTaskResultProps {
  operation: keyof typeof OPERATION_LABELS;
  selectTasks: (taskIds: string[]) => void;
  setModalOpen: (open: boolean) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
}

export const useBulkTaskResult = ({
  operation,
  selectTasks,
  setModalOpen,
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
            onPress={() => setModalOpen(true)}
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
