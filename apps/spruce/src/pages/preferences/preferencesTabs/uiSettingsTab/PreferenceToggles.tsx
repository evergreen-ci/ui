import { useState } from "react";
import { Switch } from "@via-ds/components/switch";
import {
  getLocalStorageBoolean,
  setLocalStorageBoolean,
} from "@evg-ui/lib/utils/localStorage";
import { usePreferencesAnalytics } from "analytics";
import { DISABLE_QUERY_POLLING, DISABLE_TASK_REVIEW } from "constants/cookies";
import styles from "./PreferenceToggles.module.css";

export const PreferenceToggles: React.FC = () => {
  const { sendEvent } = usePreferencesAnalytics();
  const [queryPollingEnabled, setQueryPollingEnabled] = useState(
    !getLocalStorageBoolean(DISABLE_QUERY_POLLING, false),
  );
  const [taskReviewEnabled, setTaskReviewEnabled] = useState(
    !getLocalStorageBoolean(DISABLE_TASK_REVIEW, false),
  );

  const handleOnChangePolling = (c: boolean) => {
    sendEvent({
      name: "Toggled polling",
      enabled: c,
    });
    setQueryPollingEnabled(c);
    setLocalStorageBoolean(DISABLE_QUERY_POLLING, !c);
  };

  const handleToggleTaskReview = (c: boolean) => {
    sendEvent({
      name: "Toggled task review",
      enabled: c,
    });
    setTaskReviewEnabled(c);
    setLocalStorageBoolean(DISABLE_TASK_REVIEW, !c);
  };

  return (
    <div className={styles.toggles}>
      <Switch
        description="Allow background polling for active tabs in the current browser. This allows Spruce to update tasks' statuses more frequently."
        isSelected={queryPollingEnabled}
        onChange={handleOnChangePolling}
        size="small"
      >
        Background polling
      </Switch>
      <Switch
        description="Enable individual task review tracking for unsuccessful tasks. This feature can be accessed from the tasks table on a version page, or on the task page itself."
        isSelected={taskReviewEnabled}
        onChange={handleToggleTaskReview}
        size="small"
      >
        Task review
      </Switch>
    </div>
  );
};
