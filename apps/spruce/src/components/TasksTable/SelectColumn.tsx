import { Checkbox } from "@via-ds/components/checkbox";
import { ViaColumnDef } from "@evg-ui/lib/components/Table";
import { TaskTableInfo } from "components/TasksTable/types";

interface SelectColumnOptions {
  allSelected: boolean;
  onToggleAll: () => void;
  someSelected: boolean;
}

const SelectRowCheckbox: ViaColumnDef<TaskTableInfo>["cell"] = ({ row }) =>
  row.getCanSelect() ? (
    <Checkbox
      aria-label={`Select task ${row.original.displayName}`}
      data-testid="select-row"
      isIndeterminate={row.getIsSomeSelected()}
      isSelected={row.getIsSelected()}
      onChange={(isSelected) => row.toggleSelected(isSelected)}
    />
  ) : null;

export const getSelectColumn = ({
  allSelected,
  onToggleAll,
  someSelected,
}: SelectColumnOptions): ViaColumnDef<TaskTableInfo> => ({
  id: "select",
  size: 48,
  enableSorting: false,
  enableColumnFilter: false,
  cell: SelectRowCheckbox,
  meta: {
    headerActions: (
      <Checkbox
        aria-label="Select all tasks"
        data-testid="select-all-rows"
        isIndeterminate={someSelected && !allSelected}
        isSelected={allSelected}
        onChange={onToggleAll}
      />
    ),
  },
});
