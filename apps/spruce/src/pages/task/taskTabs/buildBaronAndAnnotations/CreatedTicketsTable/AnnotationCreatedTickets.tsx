import { IssueLink } from "gql/generated/types";
import AnnotationTicketRow from "../AnnotationTicketsList/AnnotationTicketRow";
import { TicketsTitle } from "../BBComponents";
import FileTicketButton from "../FileTicketButton";
import styles from "./AnnotationCreatedTickets.module.css";

interface AnnotationCreatedTicketProps {
  taskId: string;
  execution: number;
  tickets: IssueLink[];
}

const AnnotationCreatedTickets: React.FC<AnnotationCreatedTicketProps> = ({
  execution,
  taskId,
  tickets,
}) => (
  <>
    <TicketsTitle>Create a New Ticket</TicketsTitle>
    <FileTicketButton execution={execution} taskId={taskId} />
    {!!tickets?.length && (
      <>
        <TicketsTitle margin>Tickets Created From This Task</TicketsTitle>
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
      </>
    )}
  </>
);

export default AnnotationCreatedTickets;
