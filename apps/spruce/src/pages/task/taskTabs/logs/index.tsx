import { useEffect, useRef, useState } from "react";
import { Button, LinkButton } from "@via-ds/components/button";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@via-ds/components/segmented-control";
import Download from "@via-ds/icons/Download";
import queryString from "query-string";
import { useLocation } from "react-router-dom";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { downloadFile } from "@evg-ui/lib/utils/request";
import { useTaskAnalytics } from "analytics";
import { siderCardWidth } from "components/styles/Layout";
import { getParsleyTaskLogLink } from "constants/externalResources";
import { getTaskHTMLLogRoute } from "constants/routes";
import { TaskLogLinks } from "gql/generated/types";
import { useUpdateURLQueryParams } from "hooks";
import { LogTypes, QueryParams } from "types/task";
import styles from "./index.module.css";
import { AgentLog, AllLog, EventLog, SystemLog, TaskLog } from "./LogTypes";

const DEFAULT_LOG_TYPE = LogTypes.Task;
const MIN_HEIGHT_FOR_FADE = 120;

const options = {
  [LogTypes.Agent]: AgentLog,
  [LogTypes.System]: SystemLog,
  [LogTypes.Task]: TaskLog,
  [LogTypes.Event]: EventLog,
  [LogTypes.All]: AllLog,
};

const logTypeOptions: { label: string; value: LogTypes }[] = [
  { label: "Task Logs", value: LogTypes.Task },
  { label: "Agent Logs", value: LogTypes.Agent },
  { label: "System Logs", value: LogTypes.System },
  { label: "Event Logs", value: LogTypes.Event },
  { label: "Combined", value: LogTypes.All },
];

const HOST_LOG_TYPES = [LogTypes.Agent, LogTypes.System];

interface Props {
  logLinks: TaskLogLinks;
  taskId: string;
  execution: number;
  hideHostLogs?: boolean;
  isDisplayTask: boolean;
}
const Logs: React.FC<Props> = ({
  execution,
  hideHostLogs = false,
  isDisplayTask,
  logLinks,
  taskId,
}) => {
  const { sendEvent } = useTaskAnalytics();
  const updateQueryParams = useUpdateURLQueryParams();
  const { search } = useLocation();
  const parsed = queryString.parse(search);
  const logTypeParam = (parsed[QueryParams.LogType] || "")
    .toString()
    .toLowerCase() as LogTypes;

  const availableLogTypeOptions = logTypeOptions.filter(({ value }) => {
    if (isDisplayTask) {
      return value === LogTypes.Event;
    }
    if (hideHostLogs) {
      return !HOST_LOG_TYPES.includes(value);
    }
    return true;
  });
  const validatedLogType = availableLogTypeOptions.some(
    ({ value }) => value === logTypeParam,
  )
    ? logTypeParam
    : DEFAULT_LOG_TYPE;
  const [currentLog, setCurrentLog] = useState<LogTypes>(
    isDisplayTask ? LogTypes.Event : validatedLogType,
  );
  const [noLogs, setNoLogs] = useState(false);
  const [showFade, setShowFade] = useState(false);
  const logWrapperRef = useRef<HTMLDivElement>(null);
  const { success } = useToastContext();
  useEffect(() => {
    // Don't show fade overlay on small log tails
    const el = logWrapperRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setShowFade(entry.contentRect.height > MIN_HEIGHT_FOR_FADE);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onChangeLog = (value: React.Key): void => {
    const nextLogType = value as LogTypes;
    setCurrentLog(nextLogType);
    updateQueryParams({ [QueryParams.LogType]: nextLogType });
    sendEvent({
      name: "Changed log preview type",
      "log.type": nextLogType,
    });
  };

  const { htmlLink, parsleyLink, rawLink } = getLinks(
    logLinks,
    currentLog,
    taskId,
    execution,
  );
  const LogComp = options[currentLog];

  return (
    <div
      className={styles.logContainer}
      style={
        { "--sider-card-width": `${siderCardWidth}px` } as React.CSSProperties
      }
    >
      <div className={styles.logHeader}>
        <SegmentedControl
          label="Log Tail"
          onChange={onChangeLog}
          value={currentLog}
        >
          {availableLogTypeOptions.map(({ label, value }) => (
            <SegmentedControlItem key={value} value={value}>
              {label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <div className={styles.logContentWrapper}>
        <div ref={logWrapperRef}>
          {LogComp && (
            <LogComp
              execution={execution}
              setNoLogs={setNoLogs}
              taskId={taskId}
            />
          )}
        </div>
        {(htmlLink || rawLink || parsleyLink) && (
          <>
            {showFade && <div className={styles.logFadeOverlay} />}
            <div className={styles.floatingButtonContainer}>
              {parsleyLink && (
                <LinkButton
                  data-testid="parsley-log-btn"
                  href={parsleyLink}
                  isDisabled={noLogs}
                  onPress={() =>
                    sendEvent({
                      name: "Clicked log link",
                      "log.type": currentLog,
                      "log.viewer": "parsley",
                    })
                  }
                  variant="primary"
                >
                  Complete logs on Parsley
                </LinkButton>
              )}
              {htmlLink && (
                <LinkButton
                  data-testid="html-log-btn"
                  href={htmlLink}
                  isDisabled={noLogs}
                  onPress={() =>
                    sendEvent({
                      name: "Clicked log link",
                      "log.type": currentLog,
                      "log.viewer": "html",
                    })
                  }
                >
                  HTML
                </LinkButton>
              )}
              {rawLink && (
                <LinkButton
                  data-testid="raw-log-btn"
                  href={rawLink}
                  isDisabled={noLogs}
                  onPress={() =>
                    sendEvent({
                      name: "Clicked log link",
                      "log.type": currentLog,
                      "log.viewer": "raw",
                    })
                  }
                >
                  Raw
                </LinkButton>
              )}
              {rawLink && (
                <Button
                  aria-label="Download log"
                  data-testid="download-log-btn"
                  isDisabled={noLogs}
                  onPress={() => {
                    downloadFile(rawLink, `${taskId}_${currentLog}.log`, () => {
                      success("Log downloaded started");
                    });
                    sendEvent({
                      name: "Clicked log link",
                      "log.type": currentLog,
                      "log.viewer": "download",
                    });
                  }}
                >
                  <Download />
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface GetLinksResult {
  htmlLink?: string;
  parsleyLink?: string;
  rawLink?: string;
}

const getLinks = (
  logLinks: TaskLogLinks,
  logType: LogTypes,
  taskId: string,
  execution: number,
): GetLinksResult => {
  if (!logLinks || logType === LogTypes.Event) {
    return {};
  }
  const rawLink = `${
    {
      [LogTypes.Agent]: logLinks.agentLogLink,
      [LogTypes.System]: logLinks.systemLogLink,
      [LogTypes.Task]: logLinks.taskLogLink,
      [LogTypes.All]: logLinks.allLogLink,
    }[logType] ?? ""
  }&text=true`;
  return {
    htmlLink: getTaskHTMLLogRoute(taskId, execution, logType),
    parsleyLink: getParsleyTaskLogLink(logType, taskId, execution),
    rawLink,
  };
};

export default Logs;
