import { Link } from "@via-ds/components/typography";
import pluralize from "pluralize";
import {
  BaseTable,
  LGColumnDef,
  useLeafyGreenTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import { getTaskRoute } from "constants/routes";
import { TaskError } from "gql/generated/types";
import styles from "./TaskErrorsModal.module.css";

interface TaskErrorsModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  taskErrors: TaskError[];
}

export const TaskErrorsModal: React.FC<TaskErrorsModalProps> = ({
  open,
  setOpen,
  taskErrors,
}) => {
  const table = useLeafyGreenTable<TaskError>({
    columns,
    data: taskErrors,
    enableColumnFilters: false,
    enableSorting: false,
  });

  return (
    <DisplayModal
      isOpen={open}
      onOpenChange={setOpen}
      size="large"
      title={`${taskErrors.length} ${pluralize("task", taskErrors.length)} could not be modified`}
    >
      <BaseTable shouldAlternateRowColor table={table} />
    </DisplayModal>
  );
};

const columns: LGColumnDef<TaskError>[] = [
  {
    accessorKey: "taskId",
    header: "Task ID",
    cell: ({ getValue }) => {
      const taskId = getValue() as string;
      return (
        <Link className={styles.taskLink} href={getTaskRoute(taskId)}>
          {taskId}
        </Link>
      );
    },
  },
  {
    accessorKey: "reason",
    header: "Reason",
    size: 600,
  },
];
