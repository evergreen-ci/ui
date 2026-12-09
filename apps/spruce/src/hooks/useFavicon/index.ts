import { useEffect } from "react";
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

export const useFavicon = (versionStatus?: string) => {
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
