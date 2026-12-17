import { gql } from "@apollo/client";

export const PATCH_VERSION = gql`
  query PatchVersion($id: String!) {
    patch(patchId: $id) {
      id
      version {
        id
      }
    }
  }
`;
