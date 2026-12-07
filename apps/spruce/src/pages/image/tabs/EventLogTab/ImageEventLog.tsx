import { useState } from "react";
import { Card } from "@via-ds/components/card";
import { ProgressCircle } from "@via-ds/components/progress-circle";
import { SearchField } from "@via-ds/components/search-field";
import { H4 } from "@via-ds/components/typography";
import { useImageAnalytics } from "analytics";
import { LoadingButton } from "components/Buttons";
import { useEvents } from "components/Settings/EventLog/useEvents";
import { ImageEvent } from "gql/generated/types";
import styles from "./EventLogTab.module.css";
import { Header } from "./Header";
import { ImageEventLogTable } from "./ImageEventLogTable";

type ImageEventLogProps = {
  events: ImageEvent[];
  handleFetchMore: () => void;
  lastFetchedCount: number | undefined;
  limit: number;
  loading: boolean;
};

export const ImageEventLog: React.FC<ImageEventLogProps> = ({
  events,
  handleFetchMore,
  lastFetchedCount,
  limit,
  loading,
}) => {
  const { allEventsFetched } = useEvents(limit, lastFetchedCount, loading);
  const { sendEvent } = useImageAnalytics();

  const [globalSearch, setGlobalSearch] = useState("");

  const initialLoading = events.length === 0 && loading;

  const allEventsFetchedCopy =
    events.length > 0 ? "No more events to show." : "No events to show.";

  return (
    <div className={styles.eventLog}>
      <div className={styles.searchContainer}>
        <SearchField
          aria-label="Global search by name"
          onChange={setGlobalSearch}
          onSubmit={() => {
            sendEvent({ name: "Used global search", search: globalSearch });
          }}
          placeholder="Global search by name"
          value={globalSearch}
        />
      </div>
      {initialLoading && (
        <ProgressCircle
          aria-label="Loading events"
          className={styles.loader}
          size="4xlarge"
        />
      )}
      {events.map((event) => {
        const { amiAfter, amiBefore, entries, timestamp } = event;
        return (
          <Card
            key={`event_log_${timestamp}`}
            data-testid="image-event-log-card"
          >
            <Header
              amiAfter={amiAfter}
              amiBefore={amiBefore ?? ""}
              timestamp={timestamp}
            />
            <ImageEventLogTable entries={entries} globalFilter={globalSearch} />
          </Card>
        );
      })}
      {!allEventsFetched && events.length > 0 && (
        <LoadingButton
          className={styles.centered}
          data-testid="load-more-button"
          loading={loading}
          onClick={() => {
            sendEvent({ name: "Clicked 'Load more events' button" });
            handleFetchMore();
          }}
          variant="primary"
        >
          Load more events
        </LoadingButton>
      )}
      {allEventsFetched && (
        <H4 className={styles.centered} elementType="p">
          {allEventsFetchedCopy}
        </H4>
      )}
    </div>
  );
};
