import { useMutation } from "@apollo/client/react";
import { Menu, MenuItem } from "@leafygreen-ui/menu";
import { Button } from "@via-ds/components/button";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { useTaskAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { useSuccessToastWithNotify } from "components/Notifications/RestartToastMessage/useSuccessToastWithNotify";
import { Requester } from "constants/requesters";
import {
  RestartTaskMutation,
  RestartTaskMutationVariables,
  TaskQuery,
} from "gql/generated/types";
import { RESTART_TASK } from "gql/mutations";
import {
  DISABLED_PROJECT_MESSAGE,
  isProjectDisabled,
} from "utils/disabledProject";

interface Props {
  isDisplayTask: boolean;
  task: NonNullable<TaskQuery["task"]>;
}

export const RestartButton: React.FC<Props> = ({ isDisplayTask, task }) => {
  const {
    canRestart,
    executionTasksFull,
    id: taskId,
    project,
    requester,
  } = task || {};

  const allExecutionTasksSucceeded =
    executionTasksFull?.every(
      (t) => t.displayStatus === TaskStatus.Succeeded,
    ) ?? false;

  const dispatchToast = useToastContext();

  const taskAnalytics = useTaskAnalytics();
  const [, setExecution] = useQueryParam("execution", 0);
  const dispatchSuccessToastWithNotify = useSuccessToastWithNotify({
    resourceId: taskId,
    sendEvent: taskAnalytics.sendEvent,
    type: "task",
  });

  const [restartTask, { loading: loadingRestartTask }] = useMutation<
    RestartTaskMutation,
    RestartTaskMutationVariables
  >(RESTART_TASK, {
    refetchQueries: ["TaskAllExecutions"],
    onCompleted: (data) => {
      const { latestExecution, priority } = data.restartTask ?? {};
      if ((priority || 0) < 0) {
        dispatchToast.warning(
          "Task scheduled to restart, but is disabled. Enable the task to run.",
        );
      } else {
        dispatchSuccessToastWithNotify("Task scheduled to restart.");
      }
      setExecution(latestExecution);
    },
    onError: (err) => {
      dispatchToast.error(`Error restarting task: ${err.message}`);
    },
  });

  const isMergeQueuePatch = requester === Requester.GitHubMergeQueue;
  const isMenuButton = isDisplayTask && !allExecutionTasksSucceeded;
  const isTaskProjectDisabled = isProjectDisabled(project, requester);
  const disabled = !canRestart || isMergeQueuePatch || isTaskProjectDisabled;

  let message = "This task is not restartable.";
  if (isMergeQueuePatch) {
    message = "GitHub merge queue tasks cannot be restarted.";
  } else if (isTaskProjectDisabled) {
    message = DISABLED_PROJECT_MESSAGE;
  }

  return (
    <DisabledButtonTooltip isDisabled={disabled} reason={message}>
      {isMenuButton ? (
        <Menu
          trigger={
            <Button
              data-testid="restart-task"
              isDisabled={disabled}
              isPending={loadingRestartTask}
              size="small"
            >
              Restart
            </Button>
          }
        >
          <MenuItem
            onClick={() => {
              restartTask({ variables: { taskId, failedOnly: false } });
              taskAnalytics.sendEvent({
                name: "Clicked restart task button",
                allTasks: true,
                "task.is_display_task": true,
              });
            }}
          >
            Restart all tasks
          </MenuItem>
          <MenuItem
            onClick={() => {
              restartTask({ variables: { taskId, failedOnly: true } });
              taskAnalytics.sendEvent({
                name: "Clicked restart task button",
                allTasks: false,
                "task.is_display_task": true,
              });
            }}
          >
            Restart unsuccessful tasks
          </MenuItem>
        </Menu>
      ) : (
        <Button
          key="restart"
          data-testid="restart-task"
          isDisabled={disabled}
          isPending={loadingRestartTask}
          onPress={() => {
            restartTask({ variables: { taskId, failedOnly: false } });
            taskAnalytics.sendEvent({
              name: "Clicked restart task button",
              "task.is_display_task": false,
            });
          }}
          size="small"
        >
          Restart
        </Button>
      )}
    </DisabledButtonTooltip>
  );
};
