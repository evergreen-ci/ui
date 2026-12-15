import { gql } from "@apollo/client";

export const VERSION_STATUS = gql`
  query VersionStatus($versionId: String!) {
    version(versionId: $versionId) {
      id
      status
    }
  }
`;
