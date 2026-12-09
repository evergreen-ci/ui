import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Body, Checkbox } from "@via-ds/components";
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
import { SelectedMode, SelectionState } from "pages/version/TaskSelection";
import { useBulkTaskResult } from "../useBulkTaskResult";

interface UnscheduleTasksProps {
  onSubmit: () => void;
  open: boolean;
  refEl: React.RefObject<HTMLElement | null>;
  selectTasks: (taskIds: string[]) => void;
  setModalOpen: (open: boolean) => void;
  setOpen: (open: boolean) => void;
  setTaskErrors: (taskErrors: TaskError[]) => void;
  taskSelection: SelectionState | null;
  versionId: string;
}

export const UnscheduleTasks: React.FC<UnscheduleTasksProps> = ({
  onSubmit,
  open,
  refEl,
  selectTasks,
  setModalOpen,
  setOpen,
  setTaskErrors,
  taskSelection,
  versionId,
}) => {
  const [abort, setAbort] = useState(true);
  const { onCompleted, onError } = useBulkTaskResult({
    operation: abort ? "unscheduleAndAbort" : "unschedule",
    selectTasks,
    setModalOpen,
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

  const unscheduleTasks = () => {
    onSubmit();
    if (taskSelection === null) {
      return;
    }
    if (taskSelection.mode === SelectedMode.Include) {
      unscheduleTasksByIds({
        variables: { taskIds: Array.from(taskSelection.taskIds), abort },
      });
    } else {
      unscheduleTasksByFilter({
        variables: {
          abort,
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
