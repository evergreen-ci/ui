import { Chip, ChipGroup } from "@via-ds/components/chip";
import { Orientation } from "@via-ds/components/types";
import ExpandedText from "components/ExpandedText";
import { MetadataItem, MetadataLabel } from "components/MetadataCard";
import { TaskEndDetail } from "gql/generated/types";
import { isFailedTaskStatus } from "utils/statuses";
import styles from "./DetailsDescription.module.css";

const MAX_CHAR = 100;

export const DetailsDescription = ({
  details,
  isPushCompleted = false,
}: {
  details: TaskEndDetail;
  isPushCompleted?: boolean;
}) => {
  const {
    description,
    failingCommand,
    otherFailingCommands,
    status,
    systemFailureReason,
    type,
  } = details ?? {};
  const isFailingTask = isFailedTaskStatus(status);
  const isSystemFailure = isFailingTask && type === "system";
  const baseCopy = description || failingCommand || "";
  const fullText = isFailingTask
    ? processFailingCommand(
        baseCopy,
        isPushCompleted,
        isSystemFailure ? systemFailureReason : null,
      )
    : baseCopy;

  const shouldTruncate = fullText.length > MAX_CHAR;
  const truncatedText = fullText.substring(0, MAX_CHAR).concat("...");

  let label = "Command";
  if (isSystemFailure) {
    label = "Failure reason";
  } else if (isFailingTask) {
    label = "Failing command";
  }

  return (
    <>
      <MetadataItem
        data-testid="task-metadata-command"
        label={label}
        labelColor={isFailingTask ? "var(--via-color-text-error)" : undefined}
        orientation={
          isFailingTask ? Orientation.Vertical : Orientation.Horizontal
        }
      >
        {shouldTruncate ? (
          <>
            {truncatedText}{" "}
            <ExpandedText
              align="right"
              data-testid="task-metadata-command-tooltip"
              justify="end"
              message={fullText}
            />
          </>
        ) : (
          fullText
        )}
      </MetadataItem>
      {otherFailingCommands.length > 0 ? (
        <MetadataItem data-testid="task-metadata-other-failing-commands">
          <details>
            <summary
              className={styles.summary}
              data-testid="other-failing-commands-summary"
            >
              <MetadataLabel>
                Other Failing Commands ({otherFailingCommands.length})
              </MetadataLabel>
            </summary>
            <ul className={styles.otherFailingCommands}>
              {otherFailingCommands.map(
                ({ failureMetadataTags, fullDisplayName }) => (
                  <li key={fullDisplayName}>
                    {fullDisplayName}
                    {failureMetadataTags.length > 0 && (
                      <ChipGroup
                        aria-label={`${fullDisplayName} failure metadata tags`}
                        className={styles.chipGroup}
                      >
                        {failureMetadataTags.map((t) => (
                          <Chip key={`${fullDisplayName}-${t}`} id={t}>
                            {t}
                          </Chip>
                        ))}
                      </ChipGroup>
                    )}
                  </li>
                ),
              )}
            </ul>
          </details>
        </MetadataItem>
      ) : null}
    </>
  );
};

const processFailingCommand = (
  description: string,
  isPushCompleted: boolean,
  systemFailureReason: string | null | undefined,
): string => {
  if (systemFailureReason) {
    return systemFailureReason;
  }
  if (description === strandedDescription) {
    return isPushCompleted
      ? virtualTaskStrandedMessage
      : hostTaskStrandedMessage;
  }
  if (description === heartbeatDescription) {
    return heartbeatMessage;
  }
  return description;
};

const strandedDescription = "stranded";

const heartbeatDescription = "heartbeat";

const hostTaskStrandedMessage =
  "Task failed because the host became unreachable unexpectedly";

const virtualTaskStrandedMessage =
  "Virtual task failed because the runner task did not set a status for it";

const heartbeatMessage = "Task failed because it stopped sending heartbeats";
