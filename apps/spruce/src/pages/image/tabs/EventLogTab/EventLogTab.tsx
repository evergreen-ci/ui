import { Link } from "@via-ds/components";
import { Body } from "@via-ds/components/typography";
import {
  buildHostConfigurationRepoURL,
  buildHostPostConfigRepoURL,
} from "constants/externalResources";
import styles from "./EventLogTab.module.css";
import { ImageEventLog } from "./ImageEventLog";
import { IMAGE_EVENT_LIMIT, useImageEvents } from "./useImageEvents";

type EventLogTabProps = {
  imageId: string;
};

export const EventLogTab: React.FC<EventLogTabProps> = ({ imageId }) => {
  const { events, handleFetchMore, lastFetchedCount, loading } =
    useImageEvents(imageId);

  return (
    <>
      <Body className={styles.headerText}>
        With the exception of static hosts, AMI changes correspond to changes in
        the{" "}
        <Link
          href={buildHostConfigurationRepoURL}
          isStandalone={false}
          linkStyle="external"
          target="_blank"
        >
          buildhost-configuration
        </Link>{" "}
        and{" "}
        <Link
          href={buildHostPostConfigRepoURL}
          isStandalone={false}
          linkStyle="external"
          target="_blank"
        >
          buildhost-post-config
        </Link>{" "}
        repos.
      </Body>
      <ImageEventLog
        events={events}
        handleFetchMore={handleFetchMore}
        lastFetchedCount={lastFetchedCount}
        limit={IMAGE_EVENT_LIMIT}
        loading={loading}
      />
    </>
  );
};
