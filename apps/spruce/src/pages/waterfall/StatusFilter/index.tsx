import { Fragment, useState } from "react";
import {
  Combobox,
  ComboboxItem,
  ComboboxSection,
  ComboboxSeparator,
} from "@via-ds/components/combobox";
import { Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { useDebouncedCallback } from "@evg-ui/lib/hooks/useDebouncedCallback";
import { TaskStatus, TaskStatusUmbrella } from "@evg-ui/lib/types/task";
import { useWaterfallAnalytics } from "analytics";
import { TaskBox } from "components/TaskBox";
import { WaterfallFilterOptions } from "../types";
import { summarizeSelection } from "../utils";
import { StatusGroupCheckbox } from "./StatusGroupCheckbox";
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
      {orderedStatusGroups.map(
        ({ id, selectable, statuses: groupStatuses }, i) => (
          <Fragment key={id}>
            {i !== 0 ? <ComboboxSeparator /> : null}
            <ComboboxSection>
              {selectable ? (
                <Header className={styles.selectableSection}>
                  <Text slot="heading">{taskStatusToCopy[id]}</Text>
                  <StatusGroupCheckbox
                    groupId={id}
                    groupStatuses={groupStatuses}
                    onChange={handleChange}
                    statuses={statuses}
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
        ),
      )}
    </Combobox>
  );
};

// Status groups match the order of SortedTaskStatus.
const orderedStatusGroups: {
  id: TaskStatus | TaskStatusUmbrella;
  selectable: boolean;
  statuses: TaskStatus[];
}[] = [
  {
    id: TaskStatusUmbrella.Failed,
    selectable: true,
    statuses: [
      TaskStatus.Failed,
      TaskStatus.TestTimedOut,
      TaskStatus.TaskTimedOut,
      TaskStatus.KnownIssue,
    ],
  },
  {
    id: TaskStatus.SetupFailed,
    selectable: false,
    statuses: [TaskStatus.SetupFailed],
  },
  {
    id: TaskStatusUmbrella.SystemFailure,
    selectable: true,
    statuses: [
      TaskStatus.SystemFailed,
      TaskStatus.SystemTimedOut,
      TaskStatus.SystemUnresponsive,
    ],
  },
  {
    id: TaskStatusUmbrella.Running,
    selectable: true,
    statuses: [TaskStatus.Started, TaskStatus.Dispatched],
  },
  {
    id: TaskStatus.Succeeded,
    selectable: false,
    statuses: [TaskStatus.Succeeded],
  },
  {
    id: TaskStatusUmbrella.Scheduled,
    selectable: true,
    statuses: [TaskStatus.Undispatched, TaskStatus.WillRun],
  },
  {
    id: TaskStatusUmbrella.Undispatched,
    selectable: true,
    statuses: [TaskStatus.Aborted, TaskStatus.Blocked, TaskStatus.Unscheduled],
  },
];
