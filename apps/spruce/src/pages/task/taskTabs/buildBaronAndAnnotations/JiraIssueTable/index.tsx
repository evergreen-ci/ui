import { useSuspenseQuery } from "@apollo/client/react";
import { LinkButton } from "@via-ds/components/button";
import { Text } from "@via-ds/components/typography";
import OpenNewTab from "@via-ds/icons/OpenNewTab";
import { getJiraSearchUrl } from "constants/externalResources";
import {
  BuildBaronSuggestionsQuery,
  BuildBaronSuggestionsQueryVariables,
} from "gql/generated/types";
import { BUILD_BARON_SUGGESTIONS } from "gql/queries";
import { useSpruceConfig } from "hooks";
import JiraTicketList from "../JiraTicketList";

interface JiraIssueTableProps {
  taskId: string;
  execution: number;
}

const JiraIssueTable: React.FC<JiraIssueTableProps> = ({
  execution,
  taskId,
}) => {
  const spruceConfig = useSpruceConfig();
  const { data } = useSuspenseQuery<
    BuildBaronSuggestionsQuery,
    BuildBaronSuggestionsQueryVariables
  >(BUILD_BARON_SUGGESTIONS, {
    variables: {
      execution,
      taskId,
    },
  });
  const suggestions = data?.task?.buildBaronSuggestions;
  if (!suggestions) {
    return null;
  }

  const jiraHost = spruceConfig?.jira?.host;
  const jqlEscaped = encodeURIComponent(suggestions.search);
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const jiraSearchLink = getJiraSearchUrl(jiraHost, jqlEscaped);

  return (
    <>
      <Text textStyle="subtitle">
        Related tickets{" "}
        <LinkButton data-testid="jira-search-link" href={jiraSearchLink}>
          View Jira Search
          <OpenNewTab role="presentation" />
        </LinkButton>
      </Text>
      {/* build baron related jira tickets */}
      <JiraTicketList jiraIssues={suggestions.issues} />
    </>
  );
};

export default JiraIssueTable;
