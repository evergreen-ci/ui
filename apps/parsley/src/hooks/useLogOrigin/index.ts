import { useQuery } from "@apollo/client/react";
import {
  ParsleyConfigQuery,
  ParsleyConfigQueryVariables,
} from "gql/generated/types";
import { PARSLEY_CONFIG } from "gql/queries";
import { getURLOrigin } from "utils/safeURL";

const useLogOrigin = () => {
  const { data, error, loading } = useQuery<
    ParsleyConfigQuery,
    ParsleyConfigQueryVariables
  >(PARSLEY_CONFIG);
  return {
    error,
    loading,
    logOrigin: getURLOrigin(data?.spruceConfig?.ui?.logUrl) || undefined,
  };
};

export { useLogOrigin };
