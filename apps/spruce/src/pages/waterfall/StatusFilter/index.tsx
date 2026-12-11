import { Fragment, useState } from "react";
import { Checkbox, Header, Text } from "@via-ds/components";
import {
  Combobox,
  ComboboxItem,
  ComboboxSection,
  ComboboxSeparator,
} from "@via-ds/components/combobox";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { useDebouncedCallback } from "@evg-ui/lib/hooks/useDebouncedCallback";
import { TaskStatus, TaskStatusUmbrella } from "@evg-ui/lib/types/task";
import { useWaterfallAnalytics } from "analytics";
import { TaskBox } from "components/TaskBox";
import { WaterfallFilterOptions } from "../types";
import { summarizeSelection } from "../utils";
import styles from "./styles.module.css";

export const StatusFilter = () => {
  const { sendEvent } = useWaterfallAnalytics();
  const [urlStatuses, setUrlStatuses] = useQueryParam<TaskStatus[]>(
    WaterfallFilterOptions.Statuses,
    [],
  );

  // Use a separate UI state from query params to immediately toggle selection while debouncing updates to the query that would make a request
  const [statuses, setStatuses] = useState(urlStatuses);
  const setQueryParams = useDebouncedCallback(setUrlStatuses, 500);

  const handleChange = (keys: React.Key[]) => {
    const value = keys.map(String) as TaskStatus[];
    setStatuses(value);
    sendEvent({ name: "Filtered by task status", statuses: value });
    setQueryParams(value);
  };

  // Via keeps the input placeholder while focused or open, so mirror the
  // selection summary there too or "All" shows next to an active filter.
  const summarize = () => summarizeSelection(statuses, taskStatusToCopy);

  return (
    <Combobox<object, "multiple">
      data-testid="status-filter"
      dropdownWidthBasis="option"
      formatSelectionCount={summarize}
      label="Task Status"
      menuTriggerAriaLabel="Task Status"
      onChange={handleChange}
      placeholder={statuses.length ? summarize() : "All"}
      selectionMode="multiple"
      showChips={false}
      value={statuses}
    >
      {orderedStatusGroups.map(([section, groupStatuses], i) => (
        <Fragment key={section}>
          {i !== 0 ? <ComboboxSeparator /> : null}
          <ComboboxSection>
            {Object.values(TaskStatusUmbrella).includes(
              section as TaskStatusUmbrella,
            ) ? (
              <Header className={styles.selectableSection}>
                <Text slot="heading">{taskStatusToCopy[section]}</Text>
                {/* TODO: Use Via implementation for group select when available */}
                <Checkbox
                  isIndeterminate={
                    statuses.some((s) => groupStatuses.includes(s)) &&
                    !groupStatuses.every((s) => statuses.includes(s))
                  }
                  isSelected={groupStatuses.every((s) => statuses.includes(s))}
                  onChange={(isSelected) => {
                    if (isSelected) {
                      handleChange([
                        ...new Set([...statuses, ...groupStatuses]),
                      ]);
                    } else {
                      const removed = statuses.filter(
                        (s) => !groupStatuses.includes(s),
                      );
                      handleChange(removed);
                    }
                  }}
                />
              </Header>
            ) : null}

            {groupStatuses.map((ts) => (
              <ComboboxItem
                key={`${ts}-option`}
                data-testid={`${ts}-option`}
                id={ts}
                textValue={taskStatusToCopy[ts]}
              >
                <div style={{ display: "flex", gap: "4px" }}>
                  <TaskBox status={ts} />
                  {taskStatusToCopy[ts]}
                </div>
              </ComboboxItem>
            ))}
          </ComboboxSection>
        </Fragment>
      ))}
    </Combobox>
  );
};

// Umbrella status list that matches the order of SortedTaskStatus
const orderedStatusGroups: [TaskStatus | TaskStatusUmbrella, TaskStatus[]][] = [
  [
    TaskStatusUmbrella.Failed,
    [
      TaskStatus.Failed,
      TaskStatus.TestTimedOut,
      TaskStatus.TaskTimedOut,
      TaskStatus.KnownIssue,
    ],
  ],
  [TaskStatus.SetupFailed, [TaskStatus.SetupFailed]],
  [
    TaskStatusUmbrella.SystemFailure,
    [
      TaskStatus.SystemFailed,
      TaskStatus.SystemTimedOut,
      TaskStatus.SystemUnresponsive,
    ],
  ],
  [TaskStatusUmbrella.Running, [TaskStatus.Started, TaskStatus.Dispatched]],
  [TaskStatus.Succeeded, [TaskStatus.Succeeded]],
  [TaskStatusUmbrella.Scheduled, [TaskStatus.Undispatched, TaskStatus.WillRun]],
  [
    TaskStatusUmbrella.Undispatched,
    [TaskStatus.Aborted, TaskStatus.Blocked, TaskStatus.Unscheduled],
  ],
];
