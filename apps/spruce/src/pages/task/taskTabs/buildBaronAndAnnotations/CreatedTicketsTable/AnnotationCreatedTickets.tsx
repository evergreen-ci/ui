import styled from "@emotion/styled";
import { size } from "@evg-ui/lib/constants/tokens";
import { IssueLink } from "gql/generated/types";
import AnnotationTicketRow from "../AnnotationTicketsList/AnnotationTicketRow";

interface AnnotationCreatedTicketProps {
  tickets: IssueLink[];
}

const AnnotationCreatedTickets: React.FC<AnnotationCreatedTicketProps> = ({
  tickets,
}) =>
  tickets.length > 0 ? (
    <TicketContainer>
      {tickets.map(({ confidenceScore, issueKey, jiraTicket, url }) => (
        <AnnotationTicketRow
          key={issueKey}
          confidenceScore={confidenceScore}
          // @ts-expect-error: FIXME. This comment was added by an automated script.
          issueKey={issueKey}
          // @ts-expect-error: FIXME. This comment was added by an automated script.
          jiraTicket={jiraTicket}
          // @ts-expect-error: FIXME. This comment was added by an automated script.
          url={url}
        />
      ))}
    </TicketContainer>
  ) : null;

const TicketContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${size.s};
`;

export default AnnotationCreatedTickets;
