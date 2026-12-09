import { Body } from "@via-ds/components/typography";
import { StyledLink } from "@evg-ui/lib/components/styles";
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
        <StyledLink
          hideExternalIcon={false}
          href={buildHostConfigurationRepoURL}
          target="_blank"
        >
          buildhost-configuration
        </StyledLink>{" "}
        and{" "}
        <StyledLink
          hideExternalIcon={false}
          href={buildHostPostConfigRepoURL}
          target="_blank"
        >
          buildhost-post-config
        </StyledLink>{" "}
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
