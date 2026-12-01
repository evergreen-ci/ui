import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { leaveBreadcrumb, reportError } from "@evg-ui/lib/utils/errorReporting";
import { SentryBreadcrumbTypes } from "@evg-ui/lib/utils/sentry/types";
import { useLogDownloadAnalytics } from "analytics";
import { LogTypes } from "constants/enums";
import {
  LOG_FILE_DOWNLOAD_TOO_LARGE_WARNING,
  LOG_LINE_TOO_LARGE_WARNING,
} from "constants/errors";
import { LOG_FILE_SIZE_LIMIT, LOG_LINE_SIZE_LIMIT } from "constants/logs";
import {
  ParsleyConfigQuery,
  ParsleyConfigQueryVariables,
} from "gql/generated/types";
import { PARSLEY_CONFIG } from "gql/queries";
import { useLogOrigin } from "hooks/useLogOrigin";
import useStateRef from "hooks/useStateRef";
import { isProductionBuild } from "utils/environmentVariables";
import { fetchLogFile } from "utils/fetchLogFile";
import { getBytesAsString } from "utils/string";

type UseLogDownloader = {
  downloadSizeLimit?: number;
  logType: LogTypes;
  onComplete: (logs: string[]) => void;
  url: string;
};

/**
 * `useLogDownloader` is a custom hook that downloads a log file from a given URL.
 * It uses a fetch stream to download the log file and splits the log file into an array of strings.
 * Each string is split based on the newline character.
 * @param props - hook params object
 * @param props.url - the url to fetch
 * @param props.logType - the type of log file to download
 * @param props.downloadSizeLimit - the maximum size of the log file to download
 * @param props.onComplete - callback invoked with the parsed log lines once download finishes
 * @returns an object with the following properties:
 * - isLoading: a boolean that is true while the log is being downloaded
 * - error: an error message if the download fails
 * - fileSize: the size of the log file in bytes
 */
const useLogDownloader = ({
  downloadSizeLimit = LOG_FILE_SIZE_LIMIT,
  logType,
  onComplete,
  url,
}: UseLogDownloader) => {
  const [error, setError] = useState<string | undefined>();
  const [fileSize, setFileSize, getFileSize] = useStateRef<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const { sendEvent } = useLogDownloadAnalytics();
  const dispatchToast = useToastContext();
  const { loading: isLoadingLogConfig } = useQuery<
    ParsleyConfigQuery,
    ParsleyConfigQueryVariables
  >(PARSLEY_CONFIG);
  const { loading: isLoadingLogOrigin, logOrigin } = useLogOrigin();
  const isLoadingTrustedOrigin = isLoadingLogConfig || isLoadingLogOrigin;

  useEffect(() => {
    leaveBreadcrumb("useLogDownloader", { url }, SentryBreadcrumbTypes.HTTP);
    // Conditionally define AbortController because it throws error in development's strict mode
    const abortController = isProductionBuild()
      ? new AbortController()
      : undefined;
    const timeStart = Date.now();

    if (url && !isLoadingTrustedOrigin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(true);
      fetchLogFile(url, {
        abortController,
        downloadSizeLimit,
        logLineSizeLimit: LOG_LINE_SIZE_LIMIT,
        logOrigin,
        onIncompleteDownload: (reason, incompleteDownloadError) => {
          reportError(new Error("Incomplete download"), {
            context: {
              incompleteDownloadError,
              message: reason,
              url,
            },
          }).warning();

          dispatchToast.warning(LOG_FILE_DOWNLOAD_TOO_LARGE_WARNING, true, {
            shouldTimeout: false,
            title: "Log not fully downloaded",
          });
          sendEvent({
            downloaded: getFileSize(),
            duration: Date.now() - timeStart,
            name: "System Event log download incomplete",
            reason,
          });
        },
        onProgress: (progress) => {
          setFileSize(getFileSize() + progress);
        },
      })
        .then(({ result: logs, trimmedLines }) => {
          // Remove the last log line if it is empty
          if (logs[logs.length - 1] === "") {
            logs.pop();
          }
          onComplete(logs);
          if (trimmedLines) {
            sendEvent({
              downloaded: getFileSize(),
              duration: Date.now() - timeStart,
              name: "System Event log download incomplete",
              reason: "Log line size limit exceeded",
            });
            reportError(new Error("Incomplete download"), {
              context: {
                message: "Log line size limit exceeded",
                trimmedLines,
                url,
              },
            }).warning();
            dispatchToast.warning(LOG_LINE_TOO_LARGE_WARNING, true, {
              shouldTimeout: false,
              title: "Log not fully downloaded",
            });
          }
          sendEvent({
            duration: Date.now() - timeStart,
            "log.size": getFileSize(),
            "log.type": logType,
            name: "System Event log downloaded",
          });
        })
        .catch((err: Error) => {
          leaveBreadcrumb(
            "useLogDownloader",
            {
              duration: Date.now() - timeStart,
              err,
              fileSize: getFileSize(),
              url,
            },
            SentryBreadcrumbTypes.Error,
          );
          reportError(err).warning();
          setError(err.message);
          sendEvent({
            duration: Date.now() - timeStart,
            "log.size": getFileSize(),
            "log.type": logType,
            name: "System Event log download failed",
            reason: err.message,
          });
        })
        .finally(() => {
          leaveBreadcrumb(
            "useLogDownloader",
            {
              fileSize: getBytesAsString(getFileSize()),
              time: Date.now() - timeStart,
              url,
            },
            SentryBreadcrumbTypes.HTTP,
          );
          setIsLoading(false);
        });
    }

    return () => {
      // Cancel the request if the component unmounts
      abortController?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, sendEvent, isLoadingTrustedOrigin, logOrigin]);
  return { error, fileSize, isLoading: isLoading || isLoadingTrustedOrigin };
};

export { useLogDownloader };
