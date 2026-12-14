import { useState } from "react";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import {
  Button,
  ButtonVariant,
  Content,
  Description,
  ProgressCircle,
  ProgressCircleSize,
  Text,
} from "@via-ds/components";
import { AlertDialog, DialogRoot } from "@via-ds/components/dialog";
import { toZonedTime } from "date-fns-tz";
import { StyledRouterLink, WordBreak } from "@evg-ui/lib/components/styles";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { getTaskRoute } from "constants/routes";
import { utcTimeZone } from "constants/time";
import {
  AdminTasksToRestartQuery,
  AdminTasksToRestartQueryVariables,
  RestartAdminTasksMutation,
  RestartAdminTasksMutationVariables,
  RestartAdminTasksOptions,
} from "gql/generated/types";
import { RESTART_ADMIN_TASKS } from "gql/mutations";
import { ADMIN_TASKS_TO_RESTART } from "gql/queries";
import styles from "./RestartTasksButton.module.css";
import { RestartTasksFormState } from "./types";

interface RestartTasksModalProps {
  handleClose: () => void;
  open: boolean;
  restartOpts: RestartAdminTasksOptions;
}

const RestartTasksModal: React.FC<RestartTasksModalProps> = ({
  handleClose,
  open,
  restartOpts,
}) => {
  const dispatchToast = useToastContext();

  const { data, loading } = useQuery<
    AdminTasksToRestartQuery,
    AdminTasksToRestartQueryVariables
  >(
    ADMIN_TASKS_TO_RESTART,
    open ? { variables: { opts: restartOpts } } : skipToken,
  );
  const { adminTasksToRestart } = data ?? {};
  const { tasksToRestart } = adminTasksToRestart ?? {};

  const [restartAdminTasks] = useMutation<
    RestartAdminTasksMutation,
    RestartAdminTasksMutationVariables
  >(RESTART_ADMIN_TASKS, {
    onCompleted: (res) => {
      dispatchToast.success(
        `Created job to restart ${res.restartAdminTasks.numRestartedTasks} tasks.`,
      );
    },
    onError: (err) => {
      dispatchToast.success(`Failed to schedule job: ${err}`);
    },
  });

  const hasTasksToRestart = tasksToRestart && tasksToRestart.length > 0;

  return (
    <DialogRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleClose();
        }
      }}
    >
      <AlertDialog data-testid="restart-tasks-modal">
        <Text slot="title">Submit Restart Tasks</Text>
        <Content className={styles.body} isScrollable>
          {loading ? (
            <div className={styles.loadingIndicator}>
              <ProgressCircle
                aria-label="Loading tasks to restart"
                className={styles.progressCircle}
                size={ProgressCircleSize.XXXXLarge}
              />
              <Description>Loading…</Description>
            </div>
          ) : (
            <div>
              {hasTasksToRestart ? (
                <>
                  <Description>
                    The following {tasksToRestart.length} tasks will be
                    restarted:
                  </Description>
                  <ul data-testid="restart-tasks-list">
                    {tasksToRestart.map((t) => (
                      <li key={t.id}>
                        <StyledRouterLink to={getTaskRoute(t.id)}>
                          <WordBreak>{t.id}</WordBreak>
                        </StyledRouterLink>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                "No tasks found."
              )}
            </div>
          )}
        </Content>
        <Button slot="cancel">Cancel</Button>
        <Button
          isDisabled={!hasTasksToRestart}
          onPress={() => {
            restartAdminTasks({ variables: { opts: restartOpts } });
            handleClose();
          }}
          slot="action"
        >
          Confirm
        </Button>
      </AlertDialog>
    </DialogRoot>
  );
};

interface RestartTasksButtonProps {
  disabled: boolean;
  formState: RestartTasksFormState;
}

export const RestartTasksButton: React.FC<RestartTasksButtonProps> = ({
  disabled,
  formState,
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  const endTime = calculateTargetTime(
    formState.end.endDate,
    formState.end.endTime,
  );
  const startTime = calculateTargetTime(
    formState.start.startDate,
    formState.start.startTime,
  );
  const restartOpts: RestartAdminTasksOptions = {
    endTime,
    includeSetupFailed: formState.includeTasks.includeSetupFailed,
    includeSystemFailed: formState.includeTasks.includeSystemFailed,
    includeTestFailed: formState.includeTasks.includeTestFailed,
    startTime,
  };

  return (
    <>
      <RestartTasksModal
        handleClose={() => setModalOpen(false)}
        open={modalOpen}
        restartOpts={restartOpts}
      />
      <Button
        data-testid="restart-tasks-button"
        isDisabled={disabled}
        onPress={() => setModalOpen(true)}
        variant={ButtonVariant.Primary}
      >
        Preview restart tasks
      </Button>
    </>
  );
};

const calculateTargetTime = (date: string, time: string) => {
  const localDate = new Date(date);

  // Dates don't store timezone information so we should convert
  // to UTC before sending to backend.
  const targetDate = toZonedTime(localDate, utcTimeZone);
  const targetTime = new Date(time);
  targetDate.setHours(targetTime.getHours());
  targetDate.setMinutes(targetTime.getMinutes());
  return targetDate;
};
