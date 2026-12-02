import EventLog from "components/Settings/EventLog";
import { Event } from "components/Settings/EventLog/types";
import { AdminSettingsSkeleton } from "../AdminSettingsSkeleton";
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
      <AdminSettingsSkeleton
        data-testid="admin-events-skeleton"
        variant="paragraph"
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
