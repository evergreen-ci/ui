import { useCallback } from "react";
import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { Disclaimer } from "@via-ds/components/typography";
import { StyledLink } from "@evg-ui/lib/components/styles";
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
            <StyledLink
              className={styles.jiraSummaryLink}
              data-testid={key}
              href={url}
              onClick={handleClick}
              title={summary}
            >
              {key}: {trimStringFromMiddle(summary, 80)}
            </StyledLink>

            <Badge data-testid={`${key}-badge`} variant={BadgeVariant.Status}>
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
