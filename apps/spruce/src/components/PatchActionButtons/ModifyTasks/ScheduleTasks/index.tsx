import { useMutation } from "@apollo/client/react";
import { MenuItem } from "@via-ds/components/menu";
import { Text } from "@via-ds/components/typography";
import { DisabledItemTooltip } from "components/ButtonDropdown";
import {
  ScheduleTasksByFilterMutation,
  ScheduleTasksByFilterMutationVariables,
  ScheduleTasksByIdsMutation,
  ScheduleTasksByIdsMutationVariables,
  TaskError,
} from "gql/generated/types";
import { SCHEDULE_TASKS_BY_FILTER, SCHEDULE_TASKS_BY_IDS } from "gql/mutations";
import { SelectionState } from "pages/version/TaskSelection";
import { DISABLED_PROJECT_MESSAGE } from "utils/disabledProject";
import {
  BulkOperationHandlers,
  runBulkOperation,
  useBulkTaskResult,
} from "../useBulkTaskResult";

interface ScheduleTasksProps {
  isProjectDisabled: boolean;
  openErrorModal: () => void;
  selectTasks: (taskIds: string[]) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
  taskSelection: SelectionState | null;
  versionId: string;
}

export const ScheduleTasks: React.FC<ScheduleTasksProps> = ({
  isProjectDisabled,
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

  const byIds: BulkOperationHandlers["byIds"] = (variables) =>
    scheduleTasksByIds({ variables });

  const byFilter: BulkOperationHandlers["byFilter"] = (variables) =>
    scheduleTasksByFilter({ variables });

  const scheduleTasks = () =>
    runBulkOperation(taskSelection, versionId, { byFilter, byIds });

  return (
    <MenuItem
      isDisabled={isProjectDisabled}
      onAction={scheduleTasks}
      textValue="Schedule tasks"
    >
      <DisabledItemTooltip
        isDisabled={isProjectDisabled}
        message={DISABLED_PROJECT_MESSAGE}
      >
        <Text>Schedule tasks</Text>
      </DisabledItemTooltip>
    </MenuItem>
  );
};
