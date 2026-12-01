import { gql } from "@apollo/client";

export const PARSLEY_LOG_URL_FRAGMENT = gql`
  fragment ParsleyLogURL on Query {
    spruceConfig {
      ui {
        logUrl
      }
    }
  }
`;

export const PARSLEY_CONFIG = gql`
  query ParsleyConfig {
    ...ParsleyLogURL
  }

  ${PARSLEY_LOG_URL_FRAGMENT}
`;
