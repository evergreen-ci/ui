import { useState } from "react";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  Drawer,
  DrawerCloseButton,
  DrawerRoot,
} from "@via-ds/components/drawer";
import {
  ProgressCircle,
  ProgressCircleSize,
} from "@via-ds/components/progress-circle";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Description, Text } from "@via-ds/components/typography";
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

interface RestartTasksDrawerProps {
  handleClose: () => void;
  open: boolean;
  restartOpts: RestartAdminTasksOptions;
}

const RestartTasksDrawer: React.FC<RestartTasksDrawerProps> = ({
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
    <DrawerRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleClose();
        }
      }}
    >
      <Drawer>
        <Header>
          <Text slot="title">Submit Restart Tasks</Text>
          <DrawerCloseButton />
        </Header>
        <Content isScrollable>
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
                  <ul className={styles.taskList}>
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
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            isDisabled={!hasTasksToRestart}
            onPress={() =>
              restartAdminTasks({ variables: { opts: restartOpts } })
            }
            slot="close"
            variant={ButtonVariant.Primary}
          >
            Confirm
          </Button>
        </Footer>
      </Drawer>
    </DrawerRoot>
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
  const [drawerOpen, setDrawerOpen] = useState(false);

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
      <RestartTasksDrawer
        handleClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        restartOpts={restartOpts}
      />
      <Button
        data-testid="restart-tasks-button"
        isDisabled={disabled}
        onPress={() => setDrawerOpen(true)}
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
