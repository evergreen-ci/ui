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
import { SelectionState } from "pages/version/TaskSelection";
import { runBulkOperation, useBulkTaskResult } from "../useBulkTaskResult";

interface ScheduleTasksProps {
  openErrorModal: () => void;
  selectTasks: (taskIds: string[]) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
  taskSelection: SelectionState | null;
  versionId: string;
}

export const ScheduleTasks: React.FC<ScheduleTasksProps> = ({
  openErrorModal,
  selectTasks,
  setTaskErrors,
  taskSelection,
  versionId,
}) => {
  const { onCompleted, onError } = useBulkTaskResult({
    openErrorModal,
    operation: "schedule",
    selectTasks,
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

  const scheduleTasks = () =>
    runBulkOperation(taskSelection, versionId, {
      byFilter: (variables) => scheduleTasksByFilter({ variables }),
      byIds: (variables) => scheduleTasksByIds({ variables }),
    });

  return (
    <MenuItem onAction={scheduleTasks} textValue="Schedule tasks">
      <Text>Schedule tasks</Text>
    </MenuItem>
  );
};
