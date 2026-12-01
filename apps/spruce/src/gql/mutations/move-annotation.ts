import { gql } from "@apollo/client";

export const MOVE_ANNOTATION = gql`
  mutation MoveAnnotationIssue($opts: MoveAnnotationIssueInput!) {
    moveAnnotationIssue(opts: $opts)
  }
`;
