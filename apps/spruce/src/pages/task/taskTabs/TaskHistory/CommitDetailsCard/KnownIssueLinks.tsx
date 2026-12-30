import { useQuery } from "@apollo/client/react";
import styled from "@emotion/styled";
import { StyledLink, StyledRouterLink } from "@evg-ui/lib/components/styles";
import { size } from "@evg-ui/lib/constants/tokens";
import { isValidHttpUrl } from "@evg-ui/lib/utils/url";
import { useTaskHistoryAnalytics } from "analytics";
import { getTaskRoute } from "constants/routes";
import {
  TaskHistoryAnnotationIssuesQuery,
  TaskHistoryAnnotationIssuesQueryVariables,
} from "gql/generated/types";
import { TASK_HISTORY_ANNOTATION_ISSUES } from "gql/queries";
import { TaskTab } from "types/task";

interface KnownIssueLinksProps {
  execution: number;
  taskId: string;
}

const KnownIssueLinks: React.FC<KnownIssueLinksProps> = ({
  execution,
  taskId,
}) => {
  const { sendEvent } = useTaskHistoryAnalytics();
  const { data } = useQuery<
    TaskHistoryAnnotationIssuesQuery,
    TaskHistoryAnnotationIssuesQueryVariables
  >(TASK_HISTORY_ANNOTATION_ISSUES, {
    variables: { taskId, execution },
  });

  const issues = data?.task?.annotation?.issues ?? [];
  if (issues.length === 0) {
    return null;
  }

  const [{ issueKey, url }, ...otherIssues] = issues;
  const label = issueKey || url || "";

  return (
    <Container data-testid="known-issue-links">
      {isValidHttpUrl(url) ? (
        <StyledLink
          data-testid="known-issue-link"
          href={url}
          onClick={() =>
            sendEvent({
              name: "Clicked known issue link",
              "issue.key": label,
            })
          }
          target="_blank"
        >
          {label}
        </StyledLink>
      ) : (
        <span>{label}</span>
      )}
      {otherIssues.length > 0 && (
        <StyledRouterLink
          data-testid="more-known-issues-link"
          onClick={() => sendEvent({ name: "Clicked more known issues link" })}
          to={getTaskRoute(taskId, { execution, tab: TaskTab.Annotations })}
        >
          +{otherIssues.length} more
        </StyledRouterLink>
      )}
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  align-items: center;
  gap: ${size.xxs};
  white-space: nowrap;
`;

export default KnownIssueLinks;
