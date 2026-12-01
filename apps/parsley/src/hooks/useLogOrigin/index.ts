import { useFragment } from "@apollo/client/react";
import { PARSLEY_LOG_URL_FRAGMENT } from "gql/queries";
import { getURLOrigin } from "utils/safeURL";

type ParsleyLogURLFragmentData = {
  spruceConfig?: {
    ui?: {
      logUrl?: string | null;
    };
  } | null;
};

const useLogOrigin = (): { logOrigin?: string; loading: boolean } => {
  const { complete, data } = useFragment<ParsleyLogURLFragmentData>({
    fragment: PARSLEY_LOG_URL_FRAGMENT,
    from: "ROOT_QUERY",
  });
  return {
    loading: !complete,
    logOrigin: getURLOrigin(data?.spruceConfig?.ui?.logUrl) || undefined,
  };
};

export { useLogOrigin };
