import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Checkbox } from "@via-ds/components/checkbox";
import { Body } from "@via-ds/components/typography";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import {
  TaskError,
  UnscheduleTasksByFilterMutation,
  UnscheduleTasksByFilterMutationVariables,
  UnscheduleTasksByIdsMutation,
  UnscheduleTasksByIdsMutationVariables,
} from "gql/generated/types";
import {
  UNSCHEDULE_TASKS_BY_FILTER,
  UNSCHEDULE_TASKS_BY_IDS,
} from "gql/mutations";
import { SelectionState } from "pages/version/TaskSelection";
import {
  BulkOperationHandlers,
  runBulkOperation,
  useBulkTaskResult,
} from "../useBulkTaskResult";

interface UnscheduleTasksProps {
  onSubmit: () => void;
  open: boolean;
  openErrorModal: () => void;
  refEl: React.RefObject<HTMLElement | null>;
  selectTasks: (taskIds: string[]) => void;
  setOpen: (open: boolean) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
  taskSelection: SelectionState | null;
  versionId: string;
}

export const UnscheduleTasks: React.FC<UnscheduleTasksProps> = ({
  onSubmit,
  open,
  openErrorModal,
  refEl,
  selectTasks,
  setOpen,
  setTaskErrors,
  taskSelection,
  versionId,
}) => {
  const [abort, setAbort] = useState(true);
  const { onCompleted, onError } = useBulkTaskResult({
    openErrorModal,
    operation: abort ? "unscheduleAndAbort" : "unschedule",
    selectTasks,
    setTaskErrors,
  });

  const [unscheduleTasksByIds] = useMutation<
    UnscheduleTasksByIdsMutation,
    UnscheduleTasksByIdsMutationVariables
  >(UNSCHEDULE_TASKS_BY_IDS, {
    onCompleted: (data) => onCompleted(data.unscheduleTasksByIds),
    onError,
  });

  const [unscheduleTasksByFilter] = useMutation<
    UnscheduleTasksByFilterMutation,
    UnscheduleTasksByFilterMutationVariables
  >(UNSCHEDULE_TASKS_BY_FILTER, {
    onCompleted: (data) => onCompleted(data.unscheduleTasksByFilter),
    onError,
  });

  const byIds: BulkOperationHandlers["byIds"] = (variables) =>
    unscheduleTasksByIds({ variables: { ...variables, abort } });

  const byFilter: BulkOperationHandlers["byFilter"] = (variables) =>
    unscheduleTasksByFilter({ variables: { ...variables, abort } });

  const unscheduleTasks = () => {
    onSubmit();
    runBulkOperation(taskSelection, versionId, { byFilter, byIds });
  };

  return (
    <Popconfirm
      data-testid="unschedule-tasks-popconfirm"
      onConfirm={unscheduleTasks}
      open={open}
      refEl={refEl}
      setOpen={setOpen}
      side="left"
    >
      <Body>Unschedule selected tasks?</Body>
      <Checkbox
        data-testid="abort-checkbox"
        isSelected={abort}
        onChange={setAbort}
      >
        Abort tasks that have already started
      </Checkbox>
    </Popconfirm>
  );
};
