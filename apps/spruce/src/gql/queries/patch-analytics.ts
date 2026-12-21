import { gql } from "@apollo/client";

export const PATCH_ANALYTICS = gql`
  query PatchAnalytics($id: String!) {
    patch(patchId: $id) {
      id
      status
    }
  }
`;
