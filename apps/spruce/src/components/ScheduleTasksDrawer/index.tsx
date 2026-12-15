import { useEffect, useReducer } from "react";
import { useLazyQuery, useMutation } from "@apollo/client/react";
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
import { Body, Text, TextStyle } from "@via-ds/components/typography";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useVersionAnalytics } from "analytics";
import { TaskSchedulingWarningBanner } from "components/Banners/TaskSchedulingWarningBanner";
import {
  ScheduleTasksByIdsMutation,
  ScheduleTasksByIdsMutationVariables,
  UndispatchedTasksQuery,
  UndispatchedTasksQueryVariables,
} from "gql/generated/types";
import { SCHEDULE_TASKS_BY_IDS } from "gql/mutations";
import { UNSCHEDULED_TASKS } from "gql/queries";
import { getTaskErrorsMessage } from "utils/string";
import { sumActivatedTasksInSet } from "utils/tasks/estimatedActivatedTasks";
import styles from "./index.module.css";
import { initialState, reducer } from "./reducer";

interface ScheduleTasksDrawerProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  versionId: string;
}
export const ScheduleTasksDrawer: React.FC<ScheduleTasksDrawerProps> = ({
  open,
  setOpen,
  versionId,
}) => {
  const [{ allTasks, selectedTasks, sortedBuildVariantGroups }, dispatch] =
    useReducer(reducer, initialState);
  const closeDrawer = () => {
    dispatch({ type: "reset" });
    setOpen(false);
  };
  const dispatchToast = useToastContext();
  const { sendEvent } = useVersionAnalytics(versionId);
  const [scheduleTasks, { loading: loadingScheduleTasksMutation }] =
    useMutation<
      ScheduleTasksByIdsMutation,
      ScheduleTasksByIdsMutationVariables
    >(SCHEDULE_TASKS_BY_IDS, {
      onCompleted({ scheduleTasksByIds }) {
        const { taskErrors } = scheduleTasksByIds;
        if (taskErrors.length) {
          dispatchToast.error(
            getTaskErrorsMessage("scheduling", taskErrors, selectedTasks.size),
          );
        } else {
          dispatchToast.success("Successfully scheduled tasks!");
        }
        closeDrawer();
      },
      onError({ message }) {
        dispatchToast.error(`There was an error scheduling tasks: ${message}`);
        closeDrawer();
      },
    });

  const [
    loadTaskData,
    { called: calledTaskData, data: taskData, loading: loadingTaskData },
  ] = useLazyQuery<UndispatchedTasksQuery, UndispatchedTasksQueryVariables>(
    UNSCHEDULED_TASKS,
  );

  useEffect(() => {
    if (open && !calledTaskData) {
      loadTaskData({ variables: { versionId } });
    }
  }, [calledTaskData, loadTaskData, open, versionId]);

  useEffect(() => {
    dispatch({ type: "ingestData", taskData });
  }, [taskData]);

  const { generatedTaskCounts = [] } = taskData?.version ?? {};

  const estimatedActivatedTasksCount = sumActivatedTasksInSet(
    selectedTasks,
    generatedTaskCounts,
  );

  return (
    <DrawerRoot
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          closeDrawer();
        }
      }}
    >
      <Drawer data-testid="schedule-tasks-drawer">
        <Header>
          <Text slot="title">Schedule Tasks</Text>
          <DrawerCloseButton />
        </Header>
        <Content isScrollable>
          <TaskSchedulingWarningBanner
            totalTasks={estimatedActivatedTasksCount}
          />
          <div>
            {loadingTaskData ? (
              <Skeleton isLoading>
                <div data-testid="loading-skeleton">
                  {Array.from({ length: 3 }, (_, index) => (
                    <Text key={index}>Placeholder build variant name</Text>
                  ))}
                </div>
              </Skeleton>
            ) : (
              <>
                {sortedBuildVariantGroups.length ? (
                  <Checkbox
                    data-testid="select-all-tasks"
                    isIndeterminate={
                      selectedTasks.size > 0 &&
                      selectedTasks.size < allTasks.length
                    }
                    isSelected={selectedTasks.size === allTasks.length}
                    name="select-all-tasks"
                    onChange={() => {
                      dispatch({
                        type: "toggleSelectAll",
                      });
                    }}
                  >
                    <Text elementType="span" textStyle={TextStyle.heading6}>
                      Select all tasks
                    </Text>
                  </Checkbox>
                ) : null}
                <Accordion allowsMultipleExpanded>
                  {sortedBuildVariantGroups.map(
                    ({ buildVariant, buildVariantDisplayName, tasks }) => {
                      const allTasksSelected = tasks.every(({ id }) =>
                        selectedTasks.has(id),
                      );
                      const someTasksSelected = tasks.some(({ id }) =>
                        selectedTasks.has(id),
                      );
                      return (
                        <div key={buildVariant} className={styles.wrapper}>
                          <AccordionItem
                            data-testid="build-variant-accordion"
                            id={buildVariant}
                          >
                            <AccordionItemHeader>
                              <AccordionItemTrigger
                                aria-label={`Toggle ${buildVariantDisplayName} tasks`}
                              />
                              <Checkbox
                                data-testid={`${buildVariant}-variant-checkbox`}
                                isIndeterminate={
                                  !allTasksSelected && someTasksSelected
                                }
                                isSelected={allTasksSelected}
                                name={buildVariant}
                                onChange={() => {
                                  dispatch({
                                    type: "toggleBuildVariant",
                                    buildVariant,
                                  });
                                }}
                              >
                                <Text
                                  elementType="span"
                                  textStyle={TextStyle.heading6}
                                >
                                  {buildVariantDisplayName}
                                </Text>
                              </Checkbox>
                            </AccordionItemHeader>
                            <AccordionItemPanel className={styles.panel}>
                              {tasks.map(({ displayName, id }) => (
                                <Checkbox
                                  key={id}
                                  data-testid={`${buildVariant}-${displayName}-task-checkbox`}
                                  isSelected={selectedTasks.has(id)}
                                  name={id}
                                  onChange={() => {
                                    dispatch({
                                      type: "toggleTask",
                                      taskId: id,
                                    });
                                  }}
                                >
                                  <span data-testid="task-checkbox-label">
                                    {displayName}
                                  </span>
                                </Checkbox>
                              ))}
                            </AccordionItemPanel>
                          </AccordionItem>
                        </div>
                      );
                    },
                  )}
                </Accordion>
              </>
            )}
            {!loadingTaskData && !sortedBuildVariantGroups.length && (
              <Body>There are no schedulable tasks.</Body>
            )}
          </div>
        </Content>
        <Footer>
          <Button slot="close">Cancel</Button>
          <Button
            className={styles.scheduleButton}
            isDisabled={
              loadingTaskData ||
              loadingScheduleTasksMutation ||
              !selectedTasks.size
            }
            onPress={() => {
              sendEvent({
                name: "Clicked schedule tasks button",
                "task.scheduled_count": selectedTasks.size,
              });
              scheduleTasks({
                variables: { taskIds: Array.from(selectedTasks) },
              });
            }}
            variant="primary"
          >
            Schedule{selectedTasks.size > 0 && ` (${selectedTasks.size})`}
          </Button>
        </Footer>
      </Drawer>
    </DrawerRoot>
  );
};
