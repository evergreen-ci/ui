import { useMutation } from "@apollo/client/react";
import { Size as ButtonSize } from "@leafygreen-ui/button";
import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { Button } from "@via-ds/components/button";
import { Chip, ChipGroup, ChipVariant } from "@via-ds/components/chip";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { Side } from "@via-ds/components/types";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { useTaskHistoryAnalytics } from "analytics";
import SetPriority from "components/SetPriority";
import {
  RestartTaskMutation,
  RestartTaskMutationVariables,
  ScheduleTasksByIdsMutation,
  ScheduleTasksByIdsMutationVariables,
} from "gql/generated/types";
import { RESTART_TASK, SCHEDULE_TASKS_BY_IDS } from "gql/mutations";
import { NotifyMeButton } from "pages/task/ActionButtons/NotifyMeButton";
import { NotificationModalSource } from "types/subscription";
import { RequiredQueryParams } from "types/task";
import { getTaskErrorsMessage } from "utils/string";
import { useTaskHistoryContext } from "../context";
import { TaskHistoryTask } from "../types";
import styles from "./CommitDetailsCard.module.css";

interface HeaderProps {
  dateCopy: string;
  isCurrentTask: boolean;
  task: TaskHistoryTask;
}

export const Header: React.FC<HeaderProps> = ({
  dateCopy,
  isCurrentTask,
  task,
}) => {
  const { sendEvent } = useTaskHistoryAnalytics();
  const dispatchToast = useToastContext();
  const { expandedTasksMap, isPatch, setExpandedTasksMap } =
    useTaskHistoryContext();
  const [, setExecution] = useQueryParam(RequiredQueryParams.Execution, 0);

  const {
    activated,
    canRestart,
    canSchedule,
    canSetPriority,
    execution,
    generator,
    id: taskId,
    priority,
  } = task;
  const hasPriority = !!priority && priority > 0;

  const [scheduleTask] = useMutation<
    ScheduleTasksByIdsMutation,
    ScheduleTasksByIdsMutationVariables
  >(SCHEDULE_TASKS_BY_IDS, {
    onCompleted: ({ scheduleTasksByIds }) => {
      if (scheduleTasksByIds.taskErrors.length) {
        dispatchToast.error(
          getTaskErrorsMessage("scheduling", scheduleTasksByIds.taskErrors),
        );
        return;
      }
      const newMap = new Map(expandedTasksMap);
      newMap.delete(task.id);
      setExpandedTasksMap(newMap);
      dispatchToast.success("Task scheduled to run");
    },
    onError: (err) => {
      dispatchToast.error(`Error scheduling task: ${err.message}`);
    },
    update: (cache, { data }) => {
      if (data?.scheduleTasksByIds.taskErrors.length) {
        return;
      }
      cache.modify({
        id: cache.identify(task),
        fields: {
          canSchedule: () => false,
          canSetPriority: () => true,
          displayStatus: () => TaskStatus.WillRun,
          activated: () => true,
        },
        broadcast: true,
      });
    },
  });

  const [restartTask] = useMutation<
    RestartTaskMutation,
    RestartTaskMutationVariables
  >(RESTART_TASK, {
    onCompleted: (data) => {
      dispatchToast.success("Task scheduled to restart");
      if (isCurrentTask) {
        const newerExecution = data?.restartTask.latestExecution ?? 0;
        setExecution(newerExecution);
      }
    },
    onError: (err) =>
      dispatchToast.error(`Error restarting task: ${err.message}`),
    update: (cache) => {
      if (!isCurrentTask) {
        cache.modify({
          id: cache.identify(task),
          fields: {
            canRestart: () => false,
            canSetPriority: () => true,
            displayStatus: () => TaskStatus.WillRun,
            execution: (cachedExecution: number) => cachedExecution + 1,
          },
          broadcast: false,
        });
      }
    },
    // Only re-request if the current task is restarted. This should be relatively
    // uncommon.
    refetchQueries: [isCurrentTask ? "TaskHistory" : ""],
  });

  return (
    <div className={styles.row}>
      <div className={styles.row}>
        <span>{dateCopy}</span>
        {generator?.ingestTime && (
          <InfoSprinkle>
            Generated tasks are sorted by generator ingest time.
          </InfoSprinkle>
        )}
      </div>
      {isCurrentTask && (
        <Badge data-testid="this-task-badge" variant={BadgeVariant.Info}>
          {isPatch ? "Base" : "This"} Task
        </Badge>
      )}
      {(execution > 0 || hasPriority) && (
        <ChipGroup aria-label="Task attributes">
          {execution > 0 && (
            <Chip
              data-testid="execution-chip"
              id="execution"
              variant={ChipVariant.Gray}
            >
              Executions: {execution + 1}
            </Chip>
          )}
          {hasPriority && (
            <Chip
              data-testid="priority-chip"
              id="priority"
              variant={ChipVariant.Gray}
            >
              Priority: {priority}
            </Chip>
          )}
        </ChipGroup>
      )}
      <div className={styles.buttonContainer}>
        {activated ? (
          <Button
            data-testid="restart-button"
            isDisabled={!canRestart}
            onPress={() => {
              sendEvent({
                name: "Clicked restart task button",
                "task.id": taskId,
              });
              restartTask({ variables: { taskId, failedOnly: false } });
            }}
            size="small"
          >
            Restart Task
          </Button>
        ) : (
          <Button
            data-testid="schedule-button"
            isDisabled={!canSchedule}
            onPress={() => {
              sendEvent({
                name: "Clicked schedule task button",
                "task.id": taskId,
              });
              scheduleTask({ variables: { taskIds: [taskId] } });
            }}
            size="small"
          >
            Schedule Task
          </Button>
        )}
        <NotifyMeButton
          buttonSize={ButtonSize.XSmall}
          source={NotificationModalSource.TaskHistory}
          taskId={taskId}
        />
        <SetPriority
          disabled={!canSetPriority}
          initialPriority={priority ?? 0}
          isButton
          popconfirmSide={Side.Top}
          taskIds={[taskId]}
        />
      </div>
    </div>
  );
};
