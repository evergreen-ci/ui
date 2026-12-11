import { Fragment } from "react";
import { Header, Text } from "@via-ds/components";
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

export const StatusFilter = () => {
  const { sendEvent } = useWaterfallAnalytics();
  const [statuses, setStatuses] = useQueryParam<TaskStatus[]>(
    WaterfallFilterOptions.Statuses,
    [],
  );

  const handleChange = (keys: React.Key[]) => {
    const value = keys.map(String) as TaskStatus[];
    setStatuses(value);
    sendEvent({ name: "Filtered by task status", statuses: value });
  };

  // Batch clicks so we aren't making extra backend queries when a user selects multiple statuses.
  const debounceOnChange = useDebouncedCallback(handleChange, 500);

  // Via keeps the input placeholder while focused or open, so mirror the
  // selection summary there too or "All" shows next to an active filter.
  const summarize = () => summarizeSelection(statuses, taskStatusToCopy);

  return (
    <Combobox<object, "multiple">
      data-testid="status-filter"
      defaultValue={statuses}
      dropdownWidthBasis="option"
      formatSelectionCount={summarize}
      label="Task Status"
      menuTriggerAriaLabel="Task Status"
      onChange={debounceOnChange}
      placeholder={statuses.length ? summarize() : "All"}
      selectionMode="multiple"
      showChips={false}
    >
      {orderedStatusGroups.map(([section, umbrellaStatuses], i) => (
        <Fragment key={section}>
          {i !== 0 ? <ComboboxSeparator /> : null}
          <ComboboxSection>
            {Object.values(TaskStatusUmbrella).includes(
              section as TaskStatusUmbrella,
            ) ? (
              <Header>
                <Text slot="heading">{taskStatusToCopy[section]}</Text>
              </Header>
            ) : null}

            {umbrellaStatuses.map((ts) => (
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
