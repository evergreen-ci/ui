import { Checkbox } from "@via-ds/components/checkbox";
import { TaskStatus, TaskStatusUmbrella } from "@evg-ui/lib/types/task";

interface StatusGroupCheckboxProps {
  groupId: TaskStatus | TaskStatusUmbrella;
  groupStatuses: TaskStatus[];
  onChange: (statuses: React.Key[]) => void;
  statuses: TaskStatus[];
}

export const StatusGroupCheckbox: React.FC<StatusGroupCheckboxProps> = ({
  groupId,
  groupStatuses,
  onChange,
  statuses,
}) => {
  const isGroupSelected = groupStatuses.every((status) =>
    statuses.includes(status),
  );
  const isGroupPartiallySelected =
    statuses.some((status) => groupStatuses.includes(status)) &&
    !isGroupSelected;

  return (
    <Checkbox
      data-testid={`${groupId}-group-checkbox`}
      isIndeterminate={isGroupPartiallySelected}
      isSelected={isGroupSelected}
      onChange={(isSelected) => {
        if (isSelected) {
          onChange([...new Set([...statuses, ...groupStatuses])]);
        } else {
          onChange(
            statuses.filter((status) => !groupStatuses.includes(status)),
          );
        }
      }}
    />
  );
};
