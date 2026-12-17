import { useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import { HIDDEN_TAB_POLL_INTERVAL } from "constants/index";
import {
  VersionStatusQuery,
  VersionStatusQueryVariables,
} from "gql/generated/types";
import { VERSION_STATUS } from "gql/queries";
import { usePageVisibility } from "hooks/usePageVisibility";
import { PatchStatus } from "types/patch";

enum FaviconStatus {
  Default = "default",
  Failed = "failed",
  Success = "success",
  Pending = "pending",
}

const FAVICON_MAP: Record<FaviconStatus, string> = {
  [FaviconStatus.Default]: "/favicon.svg",
  [FaviconStatus.Failed]: "/favicon-failed.svg",
  [FaviconStatus.Success]: "/favicon-success.svg",
  [FaviconStatus.Pending]: "/favicon-pending.svg",
};

const getFaviconStatus = (status?: string): FaviconStatus => {
  switch (status) {
    case PatchStatus.Failed:
    case PatchStatus.Aborted:
      return FaviconStatus.Failed;
    case PatchStatus.Success:
      return FaviconStatus.Success;
    case PatchStatus.Created:
    case PatchStatus.Started:
      return FaviconStatus.Pending;
    default:
      return FaviconStatus.Default;
  }
};

export const useVersionFavicon = (versionId: string) => {
  const isVisible = usePageVisibility();

  const { data, startPolling, stopPolling } = useQuery<
    VersionStatusQuery,
    VersionStatusQueryVariables
  >(VERSION_STATUS, { variables: { versionId } });
  const versionStatus = data?.version?.status;
  const shouldPoll =
    !isVisible &&
    HIDDEN_TAB_POLL_INTERVAL > 0 &&
    getFaviconStatus(versionStatus) === FaviconStatus.Pending;

  useEffect(() => {
    if (shouldPoll) {
      startPolling(HIDDEN_TAB_POLL_INTERVAL);
    } else {
      stopPolling();
    }
    return stopPolling;
  }, [shouldPoll, startPolling, stopPolling]);

  useEffect(() => {
    const favicon = document.getElementById(
      "favicon",
    ) as HTMLLinkElement | null;
    if (!favicon) return;
    favicon.href = FAVICON_MAP[getFaviconStatus(versionStatus)];

    return () => {
      favicon.href = FAVICON_MAP[FaviconStatus.Default];
    };
  }, [versionStatus]);
};
