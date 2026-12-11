import { Checkbox, Header, Text } from "@via-ds/components";
import {
  Combobox,
  ComboboxItem,
  ComboboxSection,
  ComboboxSeparator,
} from "@via-ds/components/combobox";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { TaskStatus, TaskStatusUmbrella } from "@evg-ui/lib/types/task";
import { useWaterfallAnalytics } from "analytics";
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
      {options.map(([section, s], i) => (
        <>
          {i !== 0 ? <ComboboxSeparator /> : null}
          <ComboboxSection key={section}>
            {Object.values(TaskStatusUmbrella).includes(
              section as TaskStatusUmbrella,
            ) ? (
              <Header>
                <Text slot="heading">{taskStatusToCopy[section]}</Text>
                <Checkbox
                  defaultSelected={statuses.some((d) => s.includes(d))}
                  isIndeterminate={
                    statuses.some((d) => s.includes(d)) &&
                    !s.every((d) => statuses.includes(d))
                  }
                  onChange={(isSelected) => {
                    if (isSelected) {
                      handleChange([...statuses, ...s]);
                    } else {
                      const removed = statuses.filter((o) => !s.includes(o));
                      handleChange(removed);
                    }
                  }}
                />
              </Header>
            ) : null}

            {s.map((ts) => (
              <ComboboxItem
                key={`${ts}-option`}
                data-testid={`${ts}-option`}
                id={ts}
                textValue={taskStatusToCopy[ts]}
              >
                {taskStatusToCopy[ts]}
              </ComboboxItem>
            ))}
          </ComboboxSection>
        </>
      ))}
    </Combobox>
  );
};

const options: [TaskStatus | TaskStatusUmbrella, TaskStatus[]][] = [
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
