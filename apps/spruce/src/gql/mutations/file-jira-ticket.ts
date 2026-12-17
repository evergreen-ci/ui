import { gql } from "@apollo/client";

export const FILE_JIRA_TICKET = gql`
  mutation BuildBaronCreateTicket($opts: BbCreateTicketInput!) {
    bbCreateTicket(opts: $opts)
  }
`;
