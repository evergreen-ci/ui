import { useCallback } from "react";
import { Badge } from "@leafygreen-ui/badge";
import { Disclaimer } from "@leafygreen-ui/typography";
import { Link } from "@via-ds/components/typography";
import { trimStringFromMiddle } from "@evg-ui/lib/utils/string";
import { useAnnotationAnalytics } from "analytics";
import { getJiraTicketUrl } from "constants/externalResources";
import { JiraTicket } from "gql/generated/types";
import { useDateFormat, useSpruceConfig } from "hooks";
import styles from "./JiraTicketRow/index.module.css";

const JiraTicketList: React.FC<{
  jiraIssues: JiraTicket[];
}> = ({ jiraIssues }) => {
  const { sendEvent } = useAnnotationAnalytics();
  const getDateCopy = useDateFormat();
  const spruceConfig = useSpruceConfig();
  const jiraHost = spruceConfig?.jira?.host;
  const handleClick = useCallback(() => {
    sendEvent({ name: "Clicked Jira ticket summary link" });
  }, [sendEvent]);

  return (
    <>
      {jiraIssues.map(({ fields, key }) => {
        const { assigneeDisplayName, created, status, summary, updated } =
          fields ?? {};

        const url = getJiraTicketUrl(jiraHost || "", key);
        return (
          <div
            key={key}
            className={styles.container}
            data-testid="jira-ticket-row"
          >
            <Link
              aria-label={`${key}: ${summary}`}
              className={styles.jiraSummaryLink}
              data-testid={key}
              href={url}
              linkStyle="internal"
              onPress={handleClick}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span title={summary}>
                {key}: {trimStringFromMiddle(summary, 80)}
              </span>
            </Link>

            <Badge data-testid={`${key}-badge`} variant="lightgray">
              {status.name}
            </Badge>

            <div
              className={styles.bottomMetadataWrapper}
              data-testid={`${key}-metadata`}
            >
              <Disclaimer>
                Created: {getDateCopy(created, { dateOnly: true })}
              </Disclaimer>
              <Disclaimer>
                Updated: {getDateCopy(updated, { dateOnly: true })}
              </Disclaimer>
              <Disclaimer>
                {assigneeDisplayName
                  ? `Assignee: ${assigneeDisplayName}`
                  : "Unassigned"}
              </Disclaimer>
            </div>
          </div>
        );
      })}
    </>
  );
};

export default JiraTicketList;
