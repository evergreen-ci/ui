import { useMutation } from "@apollo/client/react";
import { Button, MenuItem, Size, Text } from "@via-ds/components";
import { ColorScheme } from "@via-ds/components/types";
import pluralize from "pluralize";
import { useToastContext } from "@evg-ui/lib/context/toast";
import {
  ScheduleTasksByFilterMutation,
  ScheduleTasksByFilterMutationVariables,
  ScheduleTasksByIdsMutation,
  ScheduleTasksByIdsMutationVariables,
  TaskError,
} from "gql/generated/types";
import { SCHEDULE_TASKS_BY_FILTER, SCHEDULE_TASKS_BY_IDS } from "gql/mutations";
import { SelectedMode, SelectionState } from "pages/version/TaskSelection";
import styles from "./index.module.css";

interface BulkOperationResult {
  modifiedTasks: unknown[];
  taskErrors: TaskError[];
}

interface ScheduleTasksProps {
  clearSelection: () => void;
  selectTasks: (taskIds: string[]) => void;
  setModalOpen: (open: boolean) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
  taskSelection: SelectionState | null;
  versionId: string;
}

export const ScheduleTasks: React.FC<ScheduleTasksProps> = ({
  clearSelection,
  selectTasks,
  setModalOpen,
  setTaskErrors,
  taskSelection,
  versionId,
}) => {
  const dispatchToast = useToastContext();

  const onCompleted = ({ modifiedTasks, taskErrors }: BulkOperationResult) => {
    if (modifiedTasks.length > 0) {
      dispatchToast.success(
        `Scheduled ${modifiedTasks.length} ${pluralize("task", modifiedTasks.length)}`,
      );
    }
    if (taskErrors.length > 0) {
      selectTasks(taskErrors.map(({ taskId }) => taskId)); // Keep failed tasks selected.
      setTaskErrors(taskErrors);
      dispatchToast.warning(
        <div className={styles.warningToast}>
          <span>
            {`Unable to schedule ${taskErrors.length} ${pluralize("task", taskErrors.length)}`}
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
    }
  };

  const onError = (err: Error) => {
    dispatchToast.error(`Unable to schedule tasks: ${err.message}`);
  };

  const [scheduleTasksByIds] = useMutation<
    ScheduleTasksByIdsMutation,
    ScheduleTasksByIdsMutationVariables
  >(SCHEDULE_TASKS_BY_IDS, {
    onCompleted: (data) => onCompleted(data.scheduleTasksByIds),
    onError,
  });

  const [scheduleTasksByFilter] = useMutation<
    ScheduleTasksByFilterMutation,
    ScheduleTasksByFilterMutationVariables
  >(SCHEDULE_TASKS_BY_FILTER, {
    onCompleted: (data) => onCompleted(data.scheduleTasksByFilter),
    onError,
  });

  const scheduleTasks = () => {
    if (taskSelection === null) {
      return;
    }
    if (taskSelection.mode === SelectedMode.Include) {
      scheduleTasksByIds({
        variables: { taskIds: [...taskSelection.taskIds] },
      });
    } else {
      scheduleTasksByFilter({
        variables: {
          versionId,
          filter: {
            ...taskSelection.filter,
            excludeTaskIds: Array.from(taskSelection.excludedIds),
          },
        },
      });
    }
    clearSelection();
  };

  return (
    <MenuItem
      data-testid="schedule-selected-tasks"
      id="schedule-selected-tasks"
      onAction={scheduleTasks}
      textValue="Schedule tasks"
    >
      <Text>Schedule tasks</Text>
    </MenuItem>
  );
};
