import { forwardRef } from "react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { Skeleton } from "@via-ds/components/skeleton";
import { Body } from "@via-ds/components/typography";
import ChevronLeft from "@via-ds/icons/ChevronLeft";
import ChevronRight from "@via-ds/icons/ChevronRight";
import { useQueryParams } from "@evg-ui/lib/hooks";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { cx } from "@evg-ui/lib/utils/css";
import { useTaskHistoryAnalytics } from "analytics";
import { CollapsedBox, TaskBox } from "components/TaskBox";
import { TaskHistoryDirection } from "gql/generated/types";
import { useUserTimeZone } from "hooks";
import { walkthroughTimelineProps } from "../constants";
import { useTaskHistoryContext } from "../context";
import { GroupedTask, TaskHistoryOptions, TaskHistoryTask } from "../types";
import CurrentTaskBadge, {
  currentBadgeHoverClassName,
} from "./CurrentTaskBadge";
import DateSeparator, { timelineSquareClassName } from "./DateSeparator";
import styles from "./index.module.css";

type TaskHistoryPagination = {
  mostRecentTaskOrder: number | undefined;
  oldestTaskOrder: number | undefined;
  nextPageCursor: TaskHistoryTask | null;
  prevPageCursor: TaskHistoryTask | null;
};

interface TimelineProps {
  loading: boolean;
  pagination: TaskHistoryPagination;
  tasks: GroupedTask[];
}

const TaskTimeline = forwardRef<HTMLDivElement, TimelineProps>(
  ({ loading, pagination, tasks }, ref) => {
    const [queryParams, setQueryParams] = useQueryParams();
    const timezone = useUserTimeZone();
    const { sendEvent } = useTaskHistoryAnalytics();

    const {
      baseTaskId,
      currentTask,
      hoveredTask,
      isPatch,
      selectedTask,
      setSelectedTask,
    } = useTaskHistoryContext();

    const {
      mostRecentTaskOrder,
      nextPageCursor,
      oldestTaskOrder,
      prevPageCursor,
    } = pagination;

    return (
      <div className={styles.container}>
        <Button
          aria-label="Previous page"
          isDisabled={
            loading ||
            !prevPageCursor ||
            !mostRecentTaskOrder ||
            mostRecentTaskOrder <= prevPageCursor.order
          }
          onPress={() => {
            if (prevPageCursor) {
              sendEvent({ name: "Clicked previous page button" });
              setQueryParams({
                ...queryParams,
                [TaskHistoryOptions.Date]: undefined,
                [TaskHistoryOptions.CursorID]: prevPageCursor.id,
                [TaskHistoryOptions.Direction]: TaskHistoryDirection.After,
                [TaskHistoryOptions.IncludeCursor]: false,
              });
            }
          }}
          variant={ButtonVariant.Tertiary}
        >
          <ChevronLeft />
        </Button>
        <div
          ref={ref}
          className={styles.timeline}
          data-testid="task-timeline"
          {...walkthroughTimelineProps}
        >
          {loading ? (
            <Skeleton isLoading>
              <Body>Loading task timeline</Body>
            </Skeleton>
          ) : (
            <>
              {tasks.map((t) => {
                const { commitCardRef, date, inactiveTasks, task } = t;
                if (date) {
                  return (
                    <DateSeparator
                      key={`timeline-date-separator-${date}`}
                      date={date}
                      timezone={timezone}
                    />
                  );
                } else if (task) {
                  const isHoveredTask = hoveredTask === task.id;
                  const isSelectedTask = selectedTask === task.id;
                  return (
                    <div
                      key={task.id}
                      className={cx(
                        styles.taskBoxWrapper,
                        timelineSquareClassName,
                        currentBadgeHoverClassName,
                      )}
                    >
                      <TaskBox
                        className={styles.taskBox}
                        data-active={isHoveredTask || isSelectedTask}
                        data-testid="timeline-box"
                        id={`task-box-${task.id}`}
                        onClick={() => {
                          sendEvent({
                            name: "Clicked task box",
                            "task.id": task.id,
                          });
                          if (isSelectedTask) {
                            setSelectedTask(null);
                          } else {
                            setSelectedTask(task.id);
                            commitCardRef.current?.scrollIntoView();
                          }
                        }}
                        status={task.displayStatus as TaskStatus}
                      />
                      <CurrentTaskBadge
                        isCurrentTask={
                          isPatch
                            ? baseTaskId === task.id
                            : currentTask.id === task.id
                        }
                        isPatch={isPatch}
                      />
                    </div>
                  );
                } else if (inactiveTasks) {
                  return (
                    <CollapsedBox
                      key={inactiveTasks[0].id}
                      className={timelineSquareClassName}
                      data-testid="collapsed-box"
                    >
                      {inactiveTasks.length}
                    </CollapsedBox>
                  );
                }
                return null;
              })}
            </>
          )}
        </div>
        <Button
          aria-label="Next page"
          isDisabled={
            loading ||
            !nextPageCursor ||
            !oldestTaskOrder ||
            oldestTaskOrder >= nextPageCursor.order
          }
          onPress={() => {
            if (nextPageCursor) {
              sendEvent({ name: "Clicked next page button" });
              setQueryParams({
                ...queryParams,
                [TaskHistoryOptions.Date]: undefined,
                [TaskHistoryOptions.CursorID]: nextPageCursor.id,
                [TaskHistoryOptions.Direction]: TaskHistoryDirection.Before,
                [TaskHistoryOptions.IncludeCursor]: false,
              });
            }
          }}
          variant={ButtonVariant.Tertiary}
        >
          <ChevronRight />
        </Button>
      </div>
    );
  },
);

TaskTimeline.displayName = "TaskTimeline";

export default TaskTimeline;
