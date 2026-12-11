import { useMutation } from "@apollo/client/react";
import { MenuItem, Text } from "@via-ds/components";
import {
  ScheduleTasksByFilterMutation,
  ScheduleTasksByFilterMutationVariables,
  ScheduleTasksByIdsMutation,
  ScheduleTasksByIdsMutationVariables,
  TaskError,
} from "gql/generated/types";
import { SCHEDULE_TASKS_BY_FILTER, SCHEDULE_TASKS_BY_IDS } from "gql/mutations";
import { SelectedMode, SelectionState } from "pages/version/TaskSelection";
import { useBulkTaskResult } from "../useBulkTaskResult";

interface ScheduleTasksProps {
  selectTasks: (taskIds: string[]) => void;
  setModalOpen: (open: boolean) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
  taskSelection: SelectionState | null;
  versionId: string;
}

export const ScheduleTasks: React.FC<ScheduleTasksProps> = ({
  selectTasks,
  setModalOpen,
  setTaskErrors,
  taskSelection,
  versionId,
}) => {
  const { onCompleted, onError } = useBulkTaskResult({
    operation: "schedule",
    selectTasks,
    setModalOpen,
    setTaskErrors,
  });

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
        variables: { taskIds: Array.from(taskSelection.taskIds) },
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
  };

  return (
    <MenuItem onAction={scheduleTasks} textValue="Schedule tasks">
      <Text>Schedule tasks</Text>
    </MenuItem>
  );
};
