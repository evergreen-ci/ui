import { gql } from "@apollo/client";

export const PARSLEY_CONFIG = gql`
  query ParsleyConfig {
    spruceConfig {
      ui {
        logUrl
      }
    }
  }
`;
