import { Switch } from "@via-ds/components/switch";
import { ViaTableRow } from "@evg-ui/lib/components/Table";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { useTaskReview } from "components/TaskReview/useTaskReview";
import { TaskTableInfo } from "./types";

export const ReviewedToggle: React.FC<{
  row: ViaTableRow<TaskTableInfo>;
}> = ({ row }) => {
  const { checked, task, updateDisplayTask, updateTask } = useTaskReview({
    taskId: row.original.id,
    execution: row.original.execution,
  });

  const handleClick = () => {
    if (row.subRows.length) {
      updateDisplayTask();
    } else {
      updateTask();
    }
  };

  return (
    <Switch
      aria-label={`Mark as ${checked ? "un" : ""}reviewed`}
      data-testid={`reviewed-${row.original.id}`}
      isDisabled={task.displayStatus === TaskStatus.Succeeded}
      isSelected={checked}
      onChange={handleClick}
      size="small"
    />
  );
};
