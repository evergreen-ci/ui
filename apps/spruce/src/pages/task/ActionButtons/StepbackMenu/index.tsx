import { skipToken, useQuery } from "@apollo/client/react";
import { Button } from "@via-ds/components/button";
import { Menu, MenuItem, MenuPopover, MenuRoot } from "@via-ds/components/menu";
import { InlineCode, Text } from "@via-ds/components/typography";
import CaretDown from "@via-ds/icons/CaretDown";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { shortenGithash } from "@evg-ui/lib/utils/string";
import { useTaskAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { ExecutionStatusIcon } from "components/ExecutionStatusIcon";
import { getTaskRoute } from "constants/routes";
import {
  StepbackTasksQuery,
  StepbackTasksQueryVariables,
  Task,
  TaskQuery,
} from "gql/generated/types";
import { STEPBACK_TASKS } from "gql/queries";
import styles from "./StepbackMenu.module.css";
import { CommitType } from "./types";

interface StepbackMenuProps {
  task: NonNullable<TaskQuery["task"]>;
}

type PreviousTask = Pick<
  Task,
  "id" | "execution" | "displayStatus" | "revision"
> | null;

export const StepbackMenu: React.FC<StepbackMenuProps> = ({ task }) => {
  const { sendEvent } = useTaskAnalytics();

  const { baseTask, versionMetadata } = task ?? {};

  const { data, loading } = useQuery<
    StepbackTasksQuery,
    StepbackTasksQueryVariables
  >(
    STEPBACK_TASKS,
    versionMetadata?.isPatch
      ? skipToken
      : {
          variables: {
            taskId: task.id,
            execution: task.execution,
            isPassing: task.status === TaskStatus.Succeeded,
          },
        },
  );

  const { prevTask, prevTaskCompleted, prevTaskPassing } = data?.task || {};

  if (!baseTask) {
    return (
      <DisabledButtonTooltip
        isDisabled
        reason="No historical task data available"
      >
        <Button isDisabled size="small">
          Stepback
          <CaretDown aria-hidden />
        </Button>
      </DisabledButtonTooltip>
    );
  }

  return (
    <MenuRoot>
      <Button size="small">
        Stepback
        <CaretDown aria-hidden />
      </Button>
      <MenuPopover>
        <Menu aria-label="Stepback">
          {versionMetadata?.isPatch ? (
            <RelevantCommitItem
              description="View further stepback details on the base commit page."
              disabled={loading}
              label="Base commit"
              onClick={() =>
                sendEvent({
                  name: "Clicked relevant commit",
                  type: CommitType.Base,
                })
              }
              task={baseTask}
            />
          ) : (
            <>
              <RelevantCommitItem
                disabled={loading}
                label="Previous commit"
                onClick={() =>
                  sendEvent({
                    name: "Clicked relevant commit",
                    type: CommitType.Base,
                  })
                }
                task={prevTask}
              />
              <RelevantCommitItem
                disabled={loading}
                label="Last completed"
                onClick={() =>
                  sendEvent({
                    name: "Clicked relevant commit",
                    type: CommitType.LastExecuted,
                  })
                }
                task={prevTaskCompleted}
              />
              <RelevantCommitItem
                disabled={loading}
                label="Last passing"
                onClick={() =>
                  sendEvent({
                    name: "Clicked relevant commit",
                    type: CommitType.LastPassing,
                  })
                }
                task={prevTaskPassing}
              />
              <RelevantCommitItem
                disabled={loading}
                isCurrentTask={task.id === prevTaskPassing?.nextTaskFailing?.id}
                label="Breaking commit"
                onClick={() =>
                  sendEvent({
                    name: "Clicked relevant commit",
                    type: CommitType.Breaking,
                  })
                }
                task={prevTaskPassing?.nextTaskFailing}
              />
            </>
          )}
        </Menu>
      </MenuPopover>
    </MenuRoot>
  );
};

type RelevantCommitItemProps = {
  description?: string;
  isCurrentTask?: boolean;
  disabled: boolean;
  label: string;
  onClick?: () => void;
  task?: PreviousTask;
};

const RelevantCommitItem: React.FC<RelevantCommitItemProps> = ({
  description,
  disabled,
  isCurrentTask,
  label,
  onClick,
  task,
}) => {
  if (disabled || !task || isCurrentTask) {
    return (
      <MenuItem isDisabled textValue={label}>
        <div className={styles.menuContainer}>
          <span className={styles.iconContainer} />
          <span className={styles.label}>{label}</span>
          {isCurrentTask && <span>Current</span>}
        </div>
      </MenuItem>
    );
  }

  const to = getTaskRoute(task.id, { execution: task.execution });
  return (
    <MenuItem href={to} onAction={onClick} textValue={label}>
      <div className={styles.menuContainer}>
        <span className={styles.iconContainer}>
          <ExecutionStatusIcon status={task.displayStatus} />
        </span>
        <span className={styles.label}>{label}</span>
        {task.revision && (
          <InlineCode>{shortenGithash(task.revision)}</InlineCode>
        )}
      </div>
      {description && <Text slot="description">{description}</Text>}
    </MenuItem>
  );
};
