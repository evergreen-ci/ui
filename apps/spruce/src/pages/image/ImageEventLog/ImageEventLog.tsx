import { useState } from "react";
import { Card } from "@via-ds/components/card";
import { SearchField } from "@via-ds/components/search-field";
import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import { H4 } from "@via-ds/components/typography";
import { cx } from "@evg-ui/lib/utils/css";
import { useImageAnalytics } from "analytics";
import { LoadingButton } from "components/Buttons";
import { useEvents } from "components/Settings/EventLog/useEvents";
import { ImageEvent } from "gql/generated/types";
import { Header } from "./Header";
import styles from "./ImageEventLog.module.css";
import { ImageEventLogTable } from "./ImageEventLogTable";

const skeletonBarIsShort = [false, false, true];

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
    <div className={styles.container}>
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
        <div className={styles.skeleton}>
          <Skeleton isLoading>
            {skeletonBarIsShort.map((isShort, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <SkeletonWrapper key={index}>
                <div
                  className={cx(
                    styles.skeletonBar,
                    isShort && styles.shortSkeletonBar,
                  )}
                />
              </SkeletonWrapper>
            ))}
          </Skeleton>
        </div>
      )}
      {events.map((event) => {
        const { amiAfter, amiBefore, entries, timestamp } = event;
        return (
          <Card
            key={`event_log_${timestamp}`}
            className={styles.card}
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
      {allEventsFetched && <H4 elementType="p">{allEventsFetchedCopy}</H4>}
    </div>
  );
};
