import { Combobox, ComboboxItem } from "@via-ds/components/combobox";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { SortedTaskStatus } from "@evg-ui/lib/types/task";
import { useWaterfallAnalytics } from "analytics";
import { WaterfallFilterOptions } from "../types";

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

export const StatusFilter = () => {
  const { sendEvent } = useWaterfallAnalytics();
  const [statuses, setStatuses] = useQueryParam<string[]>(
    WaterfallFilterOptions.Statuses,
    [],
  );

  const handleChange = (keys: React.Key[]) => {
    const value = keys.map(String);
    setStatuses(value);
    sendEvent({ name: "Filtered by task status", statuses: value });
  };

  // Via keeps the input placeholder while focused or open, so mirror the
  // selection summary there too or "All" shows next to an active filter.
  const summarize = () =>
    listFormat.format(
      statuses.map((s) =>
        Object.hasOwn(taskStatusToCopy, s)
          ? taskStatusToCopy[s as keyof typeof taskStatusToCopy]
          : s,
      ),
    );

  return (
    <Combobox<object, "multiple">
      data-testid="status-filter"
      formatSelectionCount={summarize}
      label="Task Status"
      menuTriggerAriaLabel="Task Status"
      onChange={handleChange}
      placeholder={statuses.length ? summarize() : "All"}
      selectionMode="multiple"
      showChips={false}
      value={statuses}
    >
      {SortedTaskStatus.map((ts) => (
        <ComboboxItem
          key={`${ts}-option`}
          data-testid={`${ts}-option`}
          id={ts}
          textValue={taskStatusToCopy[ts]}
        >
          {taskStatusToCopy[ts]}
        </ComboboxItem>
      ))}
    </Combobox>
  );
};
