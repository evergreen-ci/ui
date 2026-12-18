import { useEffect, useState } from "react";
import { Link } from "@via-ds/components/typography";
import { useTaskAnalytics } from "analytics";
import MetadataCard, {
  MetadataCardTitle,
  MetadataItem,
} from "components/MetadataCard";
import {
  TaskTimingMetric,
  getHoneycombTaskTimingURL,
} from "constants/externalResources/honeycomb";
import { TASK_TIMING_CONFIG_KEY } from "constants/index";
import { setObject } from "utils/localStorage";
import { createInitialState } from "./state";
import styles from "./TaskTiming.module.css";
import { TaskTimingConfigMenu } from "./TaskTimingConfig";

interface TaskTimingProps {
  buildVariant: string;
  projectIdentifier: string;
  taskName: string;
}

export const TaskTimingMetadata: React.FC<TaskTimingProps> = ({
  buildVariant,
  projectIdentifier,
  taskName,
}) => {
  const { sendEvent } = useTaskAnalytics();
  const [configState, setConfigState] = useState(createInitialState);

  useEffect(() => {
    // Update config in localStorage
    setObject(TASK_TIMING_CONFIG_KEY, configState);
  }, [configState]);

  const linkProps = (metric: TaskTimingMetric) => ({
    onPress: () =>
      sendEvent({
        name: "Clicked task timing link",
        metric,
        only_commits: configState.onlyCommits,
        only_successful: configState.onlySuccessful,
      }),
    href: getHoneycombTaskTimingURL({
      ...configState,
      buildVariant,
      metric,
      projectIdentifier,
      taskName,
    }),
  });

  return (
    <MetadataCard
      title={
        <div className={styles.cardHeader}>
          <MetadataCardTitle>Historical Task Timing</MetadataCardTitle>
          <TaskTimingConfigMenu
            configState={configState}
            setConfigState={setConfigState}
          />
        </div>
      }
    >
      <MetadataItem label="Total time">
        <Link linkStyle="internal" {...linkProps(TaskTimingMetric.TotalTime)}>
          Activated &rarr; Finish
        </Link>
      </MetadataItem>
      <MetadataItem label="Wait time">
        <Link linkStyle="internal" {...linkProps(TaskTimingMetric.WaitTime)}>
          Activated &rarr; Start
        </Link>
      </MetadataItem>
      <MetadataItem label="Run time">
        <Link linkStyle="internal" {...linkProps(TaskTimingMetric.RunTime)}>
          Start &rarr; Finish
        </Link>
      </MetadataItem>
    </MetadataCard>
  );
};
