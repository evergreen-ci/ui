import { IssueLink } from "gql/generated/types";
import AnnotationTicketRow from "../AnnotationTicketsList/AnnotationTicketRow";
import styles from "./AnnotationCreatedTickets.module.css";

interface AnnotationCreatedTicketProps {
  tickets: IssueLink[];
}

const AnnotationCreatedTickets: React.FC<AnnotationCreatedTicketProps> = ({
  tickets,
}) =>
  tickets.length > 0 ? (
    <div className={styles.ticketContainer}>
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
    </div>
  ) : null;

export default AnnotationCreatedTickets;
