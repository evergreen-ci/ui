import pluralize from "pluralize";
import {
  BaseTable,
  LGColumnDef,
  useLeafyGreenTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import { ShortenedRouterLink } from "components/styles";
import { getTaskRoute } from "constants/routes";
import { TaskError } from "gql/generated/types";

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
        <ShortenedRouterLink baseWidth={500} to={getTaskRoute(taskId)}>
          {taskId}
        </ShortenedRouterLink>
      );
    },
  },
  {
    accessorKey: "reason",
    header: "Reason",
    size: 400,
  },
];
