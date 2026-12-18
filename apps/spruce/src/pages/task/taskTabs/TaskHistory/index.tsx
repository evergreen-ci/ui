import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { H4 } from "@via-ds/components/typography";
import Cookies from "js-cookie";
import {
  useErrorToast,
  useQueryParam,
  useQueryParams,
} from "@evg-ui/lib/hooks";
import { cx } from "@evg-ui/lib/utils/css";
import { toEscapedRegex } from "@evg-ui/lib/utils/string";
import { SQUARE_WITH_BORDER } from "components/TaskBox";
import { WalkthroughGuideCueRef } from "components/WalkthroughGuideCue";
import { TASK_HISTORY_INACTIVE_COMMITS_VIEW } from "constants/cookies";
import { DEFAULT_POLL_INTERVAL } from "constants/index";
import { Requester, isWaterfallRequester } from "constants/requesters";
import {
  TaskHistoryDirection,
  TaskHistoryQuery,
  TaskHistoryQueryVariables,
  TaskQuery,
} from "gql/generated/types";
import { TASK_HISTORY } from "gql/queries";
import { useUserTimeZone } from "hooks";
import { useDimensions } from "hooks/useDimensions";
import useIntersectionObserver from "hooks/useIntersectionObserver";
import { getUTCEndOfDay } from "utils/date";
import { validateRegexp } from "utils/validators";
import CommitDetailsList from "./CommitDetailsList";
import { ACTIVATED_TASKS_LIMIT } from "./constants";
import { TaskHistoryContextProvider } from "./context";
import { Controls } from "./Controls";
import styles from "./index.module.css";
import OnboardingTutorial from "./OnboardingTutorial";
import TaskTimeline from "./TaskTimeline";
import { DATE_SEPARATOR_WIDTH } from "./TaskTimeline/DateSeparator";
import { TestFailureSearchInput } from "./TestFailureSearchInput";
import { TaskHistoryOptions, ViewOptions } from "./types";
import { getNextPageCursor, getPrevPageCursor, groupTasks } from "./utils";

interface TaskHistoryProps {
  task: NonNullable<TaskQuery["task"]>;
  baseTaskId: string;
}

const TaskHistory: React.FC<TaskHistoryProps> = ({ baseTaskId, task }) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { width: timelineWidth } = useDimensions<HTMLDivElement>(timelineRef);

  const guideCueRef = useRef<WalkthroughGuideCueRef>(null);

  const headerScrollRef = useRef<HTMLDivElement>(null);
  const [showShadow, setShowShadow] = useState(false);
  useIntersectionObserver(headerScrollRef, ([entry]) => {
    setShowShadow(!entry.isIntersecting);
  });

  const [viewOption, setViewOption] = useState(
    (Cookies.get(TASK_HISTORY_INACTIVE_COMMITS_VIEW) ??
      ViewOptions.Collapsed) as ViewOptions,
  );
  const shouldCollapse = viewOption === ViewOptions.Collapsed;

  const { buildVariant, displayName: taskName, project, requester } = task;
  const { identifier: projectIdentifier = "" } = project ?? {};
  const isPatch = !isWaterfallRequester(requester as Requester);

  const [queryParams, setQueryParams] = useQueryParams();
  const [failingTest] = useQueryParam<string>(
    TaskHistoryOptions.FailingTest,
    "",
  );

  const defaultCursorId = isPatch ? baseTaskId : task.id;
  const [cursorId] = useQueryParam<string>(
    TaskHistoryOptions.CursorID,
    defaultCursorId,
  );
  const [direction] = useQueryParam<TaskHistoryDirection>(
    TaskHistoryOptions.Direction,
    TaskHistoryDirection.Before,
  );
  const [includeCursor] = useQueryParam<boolean>(
    TaskHistoryOptions.IncludeCursor,
    true,
  );

  const [date] = useQueryParam<string>(TaskHistoryOptions.Date, "");
  const timezone = useUserTimeZone();
  const utcDate = getUTCEndOfDay(date, timezone);

  const { data, error, loading } = useQuery<
    TaskHistoryQuery,
    TaskHistoryQueryVariables
  >(TASK_HISTORY, {
    variables: {
      options: {
        taskName,
        buildVariant,
        projectIdentifier,
        cursorParams: {
          cursorId,
          direction,
          includeCursor,
        },
        limit: ACTIVATED_TASKS_LIMIT,
        date: utcDate,
      },
      includeGenerator: !!task.generatedBy,
    },
    fetchPolicy: "cache-first",
    pollInterval: DEFAULT_POLL_INTERVAL,
  });
  useErrorToast(error, "Unable to get task history");

  const isLoading = loading && !data;

  const { taskHistory } = data ?? {};
  const { pagination, tasks = [] } = taskHistory ?? {};
  const { mostRecentTaskOrder, oldestTaskOrder } = pagination ?? {};

  const testFailureSearchTerm = failingTest
    ? new RegExp(
        validateRegexp(failingTest) ? failingTest : toEscapedRegex(failingTest),
        "i",
      )
    : null;

  const groupedTasks = groupTasks(tasks, {
    shouldCollapse,
    timezone,
    testFailureSearchTerm,
  });

  const numVisibleTasks = Math.floor(
    timelineWidth / Math.max(SQUARE_WITH_BORDER, DATE_SEPARATOR_WIDTH),
  );

  const visibleTasks =
    direction === TaskHistoryDirection.After
      ? // Add 1 to exclude the first date that is always present.
        groupedTasks.slice(-numVisibleTasks + 1)
      : groupedTasks.slice(0, numVisibleTasks);

  const prevPageCursor = getPrevPageCursor(visibleTasks);
  const nextPageCursor = getNextPageCursor(visibleTasks);

  const numMatchingResults = useMemo(
    () => visibleTasks.reduce((acc, t) => (t.isMatching ? acc + 1 : acc), 0),
    [visibleTasks],
  );

  // This hook redirects from any page with with the AFTER parameter to the equivalent page using the BEFORE parameter.
  // The reason this is done is because we always want the visible tasks in the timeline to extend or shrink from the
  // right side when a user adjusts their screen size.
  // There may be a way to handle this more elegantly in DEVPROD-16186.
  useEffect(() => {
    if (direction === TaskHistoryDirection.After && prevPageCursor) {
      setQueryParams({
        ...queryParams,
        [TaskHistoryOptions.Direction]: TaskHistoryDirection.Before,
        [TaskHistoryOptions.CursorID]: prevPageCursor.id,
        [TaskHistoryOptions.IncludeCursor]: true,
      });
    }
  }, [direction, setQueryParams, prevPageCursor, queryParams]);

  return (
    <TaskHistoryContextProvider
      baseTaskId={isPatch ? baseTaskId : ""}
      isPatch={isPatch}
      task={task}
    >
      <div data-testid="task-history">
        <div ref={headerScrollRef} data-header-observer />
        <div className={cx(styles.stickyHeader, showShadow && styles.shadow)}>
          <Controls
            date={date}
            setViewOption={setViewOption}
            viewOption={viewOption}
          />
          <TaskTimeline
            ref={timelineRef}
            loading={isLoading}
            pagination={{
              mostRecentTaskOrder,
              oldestTaskOrder,
              nextPageCursor,
              prevPageCursor,
            }}
            tasks={visibleTasks}
          />
          <TestFailureSearchInput numMatchingResults={numMatchingResults} />
        </div>
        <div className={styles.listContent}>
          <H4>Commit Details</H4>
          <CommitDetailsList loading={isLoading} tasks={visibleTasks} />
        </div>
      </div>
      <OnboardingTutorial guideCueRef={guideCueRef} />
    </TaskHistoryContextProvider>
  );
};

export default TaskHistory;
