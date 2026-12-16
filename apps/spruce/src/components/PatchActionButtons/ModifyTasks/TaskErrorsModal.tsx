import { Content } from "@via-ds/components";
import { Link } from "@via-ds/components/typography";
import pluralize from "pluralize";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DEFAULT_PAGE_SIZE } from "@evg-ui/lib/constants/pagination";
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
  const table = useTable<TaskError>({
    columns,
    data: taskErrors,
    enableColumnFilters: false,
    enableSorting: false,
    initialState: {
      pagination: { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE },
    },
    withPagination: true,
  });

  return (
    <DisplayModal
      isOpen={open}
      onOpenChange={setOpen}
      size="large"
      title={`${taskErrors.length} ${pluralize("task", taskErrors.length)} could not be modified`}
    >
      <Content isScrollable={table.getState().pagination.pageSize > 10}>
        <ViaBaseTable
          numTotalItems={taskErrors.length}
          shouldAlternateRowColor
          shouldTruncate
          table={table}
          usePagination={taskErrors.length > DEFAULT_PAGE_SIZE}
        />
      </Content>
    </DisplayModal>
  );
};

const columns: ViaColumnDef<TaskError>[] = [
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
  },
];
