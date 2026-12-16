import Accordion from "@evg-ui/lib/components/Accordion";
import { useTaskHistoryAnalytics } from "analytics";
import { CommitDescription } from "components/CommitLabel";
import { isProduction } from "utils/environmentVariables";
import { TaskHistoryTask } from "../types";
import styles from "./CommitDetailsCard.module.css";
import FailedTestsTable from "./FailedTestsTable";

interface CommitMessageProps {
  task: TaskHistoryTask;
}

export const CommitMessage: React.FC<CommitMessageProps> = ({ task }) => {
  const { sendEvent } = useTaskHistoryAnalytics();
  const onToggle = (expanded: boolean) =>
    sendEvent({ name: "Toggled commit description", expanded });

  const { order, tests, version } = task;
  const { message, user } = version;
  const author = user.displayName ?? user.id;

  return (
    <div className={styles.row}>
      <div className={styles.commitMessage}>
        <CommitDescription
          author={author}
          message={message}
          onToggle={onToggle}
        />
        {tests.testResults.length > 0 && (
          <Accordion
            compact
            onToggle={({ isVisible }) =>
              sendEvent({
                name: "Toggled failed tests table",
                open: isVisible,
              })
            }
            title="Failed tests"
          >
            <FailedTestsTable tests={tests} />
          </Accordion>
        )}
      </div>
      {/* Use order label to debug issues with pagination. */}
      {!isProduction() && (
        <div className={styles.orderLabel}>Order: {order}</div>
      )}
    </div>
  );
};
