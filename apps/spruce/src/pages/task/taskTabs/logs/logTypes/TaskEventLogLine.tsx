import { Link } from "@via-ds/components/typography";
import { ShortenedRouterLink } from "components/styles";
import { getHostRoute, getTaskRoute } from "constants/routes";
import { TaskEventLogEntry } from "gql/generated/types";
import { useDateFormat } from "hooks";
import { TaskEventType } from "types/task";
import styles from "./TaskEventLogLine.module.css";

export const TaskEventLogLine: React.FC<TaskEventLogEntry> = ({
  data,
  eventType,
  timestamp,
}) => {
  const getDateCopy = useDateFormat();
  const { blockedOn, hostId, jiraIssue, jiraLink, priority, status, userId } =
    data;
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const route = getHostRoute(hostId);
  let message: React.JSX.Element;
  switch (eventType) {
    case TaskEventType.TaskBlocked:
      message = (
        <>
          Task is blocked on{" "}
          <ShortenedRouterLink
            baseWidth={500}
            title={blockedOn ?? ""}
            // @ts-expect-error: FIXME. This comment was added by an automated script.
            to={getTaskRoute(blockedOn)}
          >
            {blockedOn}
          </ShortenedRouterLink>
          .
        </>
      );
      break;
    case TaskEventType.TaskFinished:
      message = (
        <>
          Completed with status: <b>{status}</b>
        </>
      );
      break;
    case TaskEventType.TaskStarted:
      message = <>Marked as &quot;started&quot;</>;
      break;
    case TaskEventType.TaskDispatched:
      message = (
        <>
          Dispatched to host{" "}
          <Link href={route} linkStyle="internal">
            {hostId}
          </Link>
        </>
      );
      break;
    case TaskEventType.TaskUndispatched:
      message = (
        <>
          Undispatched from host{" "}
          <Link href={route} linkStyle="internal">
            {hostId}
          </Link>
        </>
      );
      break;
    case TaskEventType.TaskCreated:
      message = <>Task created</>;
      break;
    case TaskEventType.TaskRestarted:
      message = <>Restarted by {userId}</>;
      break;
    case TaskEventType.TaskActivated:
      message = <>Activated by {userId}</>;
      break;
    case TaskEventType.TaskJiraAlertCreated:
      message = (
        <>
          Created Jira Alert{" "}
          <Link href={jiraLink ?? ""} linkStyle="internal">
            <strong>{jiraIssue}</strong>
          </Link>
          {userId && ` by ${userId}`}
        </>
      );
      break;
    case TaskEventType.TaskDeactivated:
      message = <>Deactivated by user {userId}</>;
      break;
    case TaskEventType.TaskAbortRequest:
      message = <>Marked to abort by user {userId}</>;
      break;
    case TaskEventType.TaskScheduled:
      message = (
        <span data-testid="event-scheduled">
          {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
          Scheduled at {getDateCopy(timestamp)}
        </span>
      );
      break;
    case TaskEventType.TaskPriorityChanged:
      message = (
        <>
          Priority Changed to {priority} by {userId}
        </>
      );
      break;
    case TaskEventType.TaskDependenciesOverridden:
      message = <>Dependencies overridden by user {userId}.</>;
      break;
    case TaskEventType.MergeTaskUnscheduled:
      message = <>Merge task unscheduled by user {userId}.</>;
      break;
    case TaskEventType.ContainerAllocated:
      message = <>Container allocated for task.</>;
      break;
    default:
      // @ts-expect-error: FIXME. This comment was added by an automated script.
      message = null;
  }

  return (
    <div className={styles.row}>
      <span className={styles.timestamp} data-testid="event-ts">
        {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
        {getDateCopy(timestamp)}
      </span>
      {message}
    </div>
  );
};
