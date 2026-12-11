import styled from "@emotion/styled";
import { Button } from "@leafygreen-ui/button";
import { Tooltip } from "@leafygreen-ui/tooltip";
import Download from "@via-ds/icons/Download";
import Export from "@via-ds/icons/Export";
import { size } from "@evg-ui/lib/constants/tokens";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { downloadFile } from "@evg-ui/lib/utils/request";
import { usePreferencesAnalytics } from "analytics";
import { useLogContext } from "context/LogContext";
import { useLogOrigin } from "hooks/useLogOrigin";
import { getCredentialsForURL, getSafeHttpURL } from "utils/safeURL";
import { DetailRow } from "../styles";
import { CopyTextButton } from "./CopyTextButton";

const ButtonRow: React.FC = () => {
  const { sendEvent } = usePreferencesAnalytics();
  const { logMetadata } = useLogContext();
  const { success } = useToastContext();
  const {
    error: logConfigError,
    loading: isLoadingLogOrigin,
    logOrigin,
  } = useLogOrigin();
  const { htmlLogURL, jobLogsURL, rawLogURL } = logMetadata || {};
  const safeHtmlLogURL = getSafeHttpURL(htmlLogURL);
  const safeJobLogsURL = getSafeHttpURL(jobLogsURL);
  const safeRawLogURL = getSafeHttpURL(rawLogURL);
  const canDownloadLog =
    !!safeRawLogURL && !isLoadingLogOrigin && !logConfigError;

  return (
    <DetailRow>
      <ButtonGroup>
        <CopyTextButton />
        <Tooltip
          align="top"
          justify="middle"
          trigger={
            <Button
              data-testid="job-logs-button"
              disabled={!safeJobLogsURL}
              href={safeJobLogsURL}
              leftGlyph={<Export />}
              onClick={() => sendEvent({ name: "Clicked job logs link" })}
            >
              Job logs
            </Button>
          }
        >
          View all logs for this job
        </Tooltip>
        <Tooltip
          align="top"
          justify="middle"
          trigger={
            <Button
              data-testid="raw-log-button"
              disabled={!safeRawLogURL}
              href={safeRawLogURL}
              leftGlyph={<Export />}
              onClick={() => sendEvent({ name: "Clicked raw logs link" })}
            >
              Raw
            </Button>
          }
        >
          Open Raw log in a new tab
        </Tooltip>
        <Tooltip
          align="top"
          justify="middle"
          trigger={
            <Button
              data-testid="html-log-button"
              disabled={!safeHtmlLogURL}
              href={safeHtmlLogURL}
              leftGlyph={<Export />}
              onClick={() => sendEvent({ name: "Clicked HTML logs link" })}
            >
              HTML
            </Button>
          }
        >
          Open log in standard HTML format in a new tab
        </Tooltip>
        <Tooltip
          align="top"
          justify="middle"
          trigger={
            <Button
              data-testid="download-log-button"
              disabled={!canDownloadLog}
              leftGlyph={<Download />}
              onClick={() => {
                if (canDownloadLog) {
                  const { fileName, taskID, testID } = logMetadata ?? {};
                  const filename =
                    fileName ?? (testID ? `${testID}.log` : `${taskID}.log`);
                  downloadFile(
                    safeRawLogURL,
                    filename,
                    () => {
                      success("Log downloaded started");
                    },
                    {
                      credentials: getCredentialsForURL(
                        safeRawLogURL,
                        logOrigin,
                      ),
                    },
                  );
                  sendEvent({ name: "Clicked download logs button" });
                }
              }}
            />
          }
        >
          Download log as a file
        </Tooltip>
      </ButtonGroup>
    </DetailRow>
  );
};

const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${size.xs};
  flex-wrap: nowrap;
`;

export default ButtonRow;
