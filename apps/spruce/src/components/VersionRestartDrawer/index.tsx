import { useState } from "react";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import {
  Accordion,
  AccordionItem,
  AccordionItemHeader,
  AccordionItemPanel,
  AccordionItemTrigger,
} from "@via-ds/components/accordion";
import { Button } from "@via-ds/components/button";
import { Checkbox } from "@via-ds/components/checkbox";
import {
  Drawer,
  DrawerCloseButton,
  DrawerRoot,
} from "@via-ds/components/drawer";
import { Skeleton } from "@via-ds/components/skeleton";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { useVersionAnalytics } from "analytics";
import { TaskSchedulingWarningBanner } from "components/Banners/TaskSchedulingWarningBanner";
import { useSuccessToastWithNotify } from "components/Notifications/RestartToastMessage/useSuccessToastWithNotify";
import { finishedTaskStatuses } from "constants/task";
import {
  BuildVariantsWithChildrenQuery,
  BuildVariantsWithChildrenQueryVariables,
  RestartVersionsMutation,
  RestartVersionsMutationVariables,
} from "gql/generated/types";
import { RESTART_VERSIONS } from "gql/mutations";
import { BUILD_VARIANTS_WITH_CHILDREN } from "gql/queries";
import { sumActivatedTasksInSelectedTasks } from "utils/tasks/estimatedActivatedTasks";
import styles from "./index.module.css";
import { SelectedTasksMap } from "./types";
import VersionTasks from "./VersionTasks";

interface VersionRestartDrawerProps {
  onCancel: () => void;
  onOk: () => void;
  refetchQueries: string[];
  versionId: string;
  visible: boolean;
}

export const VersionRestartDrawer: React.FC<VersionRestartDrawerProps> = ({
  onCancel,
  onOk,
  refetchQueries,
  versionId,
  visible,
}) => {
  const dispatchToast = useToastContext();
  const { sendEvent } = useVersionAnalytics(versionId);
  const dispatchSuccessToastWithNotify = useSuccessToastWithNotify({
    resourceId: versionId,
    sendEvent: sendEvent,
    type: "version",
  });

  const [shouldAbortInProgressTasks, setShouldAbortInProgressTasks] =
    useState(false);
  const [selectedTasksMap, setSelectedTasksMap] = useState<SelectedTasksMap>(
    new Map(),
  );

  // Via keeps the drawer mounted until its close transition ends, so the body
  // is keyed on `visible` to reset its local state; this parent state needs an explicit clear.
  if (!visible && (selectedTasksMap.size > 0 || shouldAbortInProgressTasks)) {
    setSelectedTasksMap(new Map());
    setShouldAbortInProgressTasks(false);
  }

  const [restartVersions, { loading: mutationLoading }] = useMutation<
    RestartVersionsMutation,
    RestartVersionsMutationVariables
  >(RESTART_VERSIONS, {
    onCompleted: () => {
      onOk();
      dispatchSuccessToastWithNotify("Successfully restarted tasks!");
    },
    onError: (err) => {
      onOk();
      dispatchToast.error(`Error while restarting tasks: '${err.message}'`);
    },
    refetchQueries,
  });

  const { data, loading } = useQuery<
    BuildVariantsWithChildrenQuery,
    BuildVariantsWithChildrenQueryVariables
  >(
    BUILD_VARIANTS_WITH_CHILDREN,
    visible
      ? {
          variables: {
            id: versionId,
            statuses: [...finishedTaskStatuses, TaskStatus.Aborted],
          },
        }
      : skipToken,
  );

  const { version } = data || {};
  const { childVersions } = version || {};

  const selectedTotal = selectedTasksMap
    .values()
    .reduce((acc, set) => acc + set.size, 0);

  const handlePatchRestart = () => {
    sendEvent({
      name: "Clicked restart tasks button",
      abort: shouldAbortInProgressTasks,
      "task.modified_count": selectedTotal,
    });
    restartVersions({
      variables: {
        versionId,
        versionsToRestart: getTaskIds(selectedTasksMap),
        abort: shouldAbortInProgressTasks,
      },
    });
  };
  const { generatedTaskCounts = [] } = version ?? {};
  const estimatedActivatedTasksCount = sumActivatedTasksInSelectedTasks(
    Array.from(selectedTasksMap.values()),
    generatedTaskCounts,
  );

  return (
    <DrawerRoot
      isOpen={visible}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel();
        }
      }}
    >
      <Drawer className={styles.drawer} data-testid="version-restart-drawer">
        <Header>
          <Text slot="title">Modify Version</Text>
          <DrawerCloseButton />
        </Header>
        <Content key={String(visible)} isScrollable>
          <TaskSchedulingWarningBanner
            totalTasks={estimatedActivatedTasksCount}
          />
          {!version || loading ? (
            <Skeleton isLoading>
              {Array.from({ length: 3 }, (_, index) => (
                <Text key={index}>Placeholder build variant name</Text>
              ))}
            </Skeleton>
          ) : (
            <>
              <VersionTasks
                setSelectedTasksMap={setSelectedTasksMap}
                version={version}
              />
              {childVersions && (
                <div data-testid="select-downstream">
                  <Body
                    className={styles.confirmationMessage}
                    data-testid="confirmation-message"
                  >
                    Downstream Tasks
                  </Body>
                  <Accordion allowsMultipleExpanded>
                    {childVersions?.map((v) => (
                      <AccordionItem key={v?.id} id={v?.id}>
                        <AccordionItemHeader>
                          <AccordionItemTrigger>
                            {v?.projectMetadata?.identifier}
                          </AccordionItemTrigger>
                        </AccordionItemHeader>
                        <AccordionItemPanel>
                          <div className={styles.downstreamTasksContainer}>
                            <VersionTasks
                              setSelectedTasksMap={setSelectedTasksMap}
                              version={v}
                            />
                          </div>
                        </AccordionItemPanel>
                      </AccordionItem>
                    ))}
                  </Accordion>
                  <br />
                </div>
              )}
            </>
          )}
        </Content>
        <Footer className={styles.footer}>
          <div className={styles.summary}>
            <Body
              className={styles.summaryMessage}
              data-testid="confirmation-message"
            >
              Are you sure you want to restart the {selectedTotal} selected
              tasks?
            </Body>
            <Checkbox
              isSelected={shouldAbortInProgressTasks}
              onChange={setShouldAbortInProgressTasks}
            >
              Abort in progress tasks
            </Checkbox>
          </div>
          <div className={styles.actions}>
            <Button slot="close">Cancel</Button>
            <Button
              isDisabled={selectedTotal === 0 || mutationLoading}
              onPress={handlePatchRestart}
              variant="primary"
            >
              Restart
            </Button>
          </div>
        </Footer>
      </Drawer>
    </DrawerRoot>
  );
};

const getTaskIds = (selectedTasks: SelectedTasksMap) =>
  Array.from(selectedTasks.entries())
    .map(([versionId, tasks]) => ({
      versionId,
      taskIds: Array.from(tasks),
    }))
    .filter(({ taskIds }) => taskIds.length > 0);
