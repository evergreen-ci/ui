import styled from "@emotion/styled";
import { Link } from "@via-ds/components/typography";
import { size } from "@evg-ui/lib/constants/tokens";
import { ShortenedRouterLink } from "components/styles";
import { getHostRoute, getTaskRoute } from "constants/routes";
import { TaskEventLogEntry } from "gql/generated/types";
import { useDateFormat } from "hooks";
import { TaskEventType } from "types/task";

export const TaskEventLogLine: React.FC<TaskEventLogEntry> = ({
  data,
  eventType,
  timestamp,
}) => {
  const getDateCopy = useDateFormat();
  const { blockedOn, hostId, jiraIssue, jiraLink, priority, status, userId } =
    data;
  let message: React.JSX.Element;
  switch (eventType) {
    case TaskEventType.TaskBlocked:
      message = (
        <>
          Task is blocked on{" "}
          {blockedOn && (
            <ShortenedRouterLink
              baseWidth={500}
              href={getTaskRoute(blockedOn)}
              isStandalone={false}
              title={blockedOn}
            >
              {blockedOn}
            </ShortenedRouterLink>
          )}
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
          {hostId && (
            <Link href={getHostRoute(hostId)} isStandalone={false}>
              {hostId}
            </Link>
          )}
        </>
      );
      break;
    case TaskEventType.TaskUndispatched:
      message = (
        <>
          Undispatched from host{" "}
          {hostId && (
            <Link href={getHostRoute(hostId)} isStandalone={false}>
              {hostId}
            </Link>
          )}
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
          {jiraLink ? (
            <Link
              href={jiraLink}
              isStandalone={false}
              linkStyle="internal"
              rel="noopener noreferrer"
              target="_blank"
            >
              <strong>{jiraIssue}</strong>
            </Link>
          ) : (
            <strong>{jiraIssue}</strong>
          )}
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
    <Row>
      {/* @ts-expect-error: FIXME. This comment was added by an automated script. */}
      <Timestamp data-testid="event-ts">{getDateCopy(timestamp)}</Timestamp>
      {message}
    </Row>
  );
};

const Row = styled.div`
  font-size: 16px;
  padding-top: ${size.xs};
  margin-bottom: ${size.xs};
  border-top: 1px dotted #ccc;
`;

const Timestamp = styled.span`
  font-variant-numeric: tabular-nums;
  margin-right: ${size.s};
`;
