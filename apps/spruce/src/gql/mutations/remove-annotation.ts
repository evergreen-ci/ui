import { gql } from "@apollo/client";

export const REMOVE_ANNOTATION = gql`
  mutation RemoveAnnotationIssue($opts: RemoveAnnotationIssueInput!) {
    removeAnnotationIssue(opts: $opts)
  }
`;
