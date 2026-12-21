import { Link } from "@via-ds/components/typography";
import reactStringReplace from "react-string-replace";
import { getJiraTicketUrl } from "constants/externalResources";

const githubPRLinkify = (unlinkified: string | React.ReactNode[]) =>
  reactStringReplace(
    unlinkified,
    /(https:\/\/github.com\/[a-zA-Z0-9-]+\/[a-zA-Z0-9-]+\/pull\/\d+)/g,
    (match, i) => (
      <Link
        key={`${match}${i}`}
        href={match}
        isStandalone={false}
        linkStyle="internal"
        rel="noopener noreferrer"
        target="_blank"
      >
        {match}
      </Link>
    ),
  );

const jiraLinkify = (
  unlinkified: string | React.ReactNode[],
  jiraHost: string | null | undefined,
  onPress?: () => void,
) => {
  if (!jiraHost) {
    return unlinkified;
  }
  return reactStringReplace(
    unlinkified,
    /([A-Z]{1,10}-\d{1,6})/g,
    (match, i) => (
      <Link
        key={`${match}${i}`}
        data-testid="jira-link"
        href={getJiraTicketUrl(jiraHost, match)}
        isStandalone={false}
        linkStyle="internal"
        onPress={onPress}
        rel="noopener noreferrer"
        target="_blank"
      >
        {match}
      </Link>
    ),
  );
};

export { githubPRLinkify, jiraLinkify };
