import { gql } from "@apollo/client";

export const VERSION_ANALYTICS = gql`
  query VersionAnalytics($id: String!) {
    version(versionId: $id) {
      id
      isPatch
      requester
      status
    }
  }
`;
