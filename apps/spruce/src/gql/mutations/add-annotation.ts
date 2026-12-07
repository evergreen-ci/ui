import { gql } from "@apollo/client";

export const ADD_ANNOTATION = gql`
  mutation AddAnnotationIssue($opts: AddAnnotationIssueInput!) {
    addAnnotationIssue(opts: $opts)
  }
`;
