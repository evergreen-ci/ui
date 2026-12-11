import {
  ProgressCircle,
  ProgressCircleSize,
} from "@via-ds/components/progress-circle";
import EventLog from "components/Settings/EventLog";
import { Event } from "components/Settings/EventLog/types";
import styles from "./EventLogsTab.module.css";
import { ADMIN_EVENT_LIMIT, useAdminEvents } from "./useAdminEvents";

export const EventLogsTab: React.FC = () => {
  const { events, handleFetchMore, lastFetchedCount, loading } =
    useAdminEvents();

  const transformedEvents: Event[] = events.map((event) => ({
    after: event.after,
    before: event.before,
    section: event.section,
    timestamp: event.timestamp,
    user: event.user,
  }));

  if (loading && transformedEvents.length === 0) {
    return (
      <ProgressCircle
        aria-label="Loading events"
        className={styles.loader}
        size={ProgressCircleSize.XXXXLarge}
      />
    );
  }

  return (
    <EventLog
      events={transformedEvents}
      handleFetchMore={handleFetchMore}
      lastFetchedCount={lastFetchedCount}
      limit={ADMIN_EVENT_LIMIT}
      loading={loading}
    />
  );
};
