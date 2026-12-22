import { LinkButton } from "@via-ds/components/button";
import { Link } from "@via-ds/components/typography";
import TaskStatusBadge from "@evg-ui/lib/components/Badge/TaskStatusBadge";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { isValidHttpUrl } from "@evg-ui/lib/utils/url";
import { getTaskRoute } from "constants/routes";
import { TaskBuildVariantField } from "pages/version/Tabs/TestAnalysis/types";
import { TaskTab } from "types/task";
import styles from "../../index.module.css";

interface FailedTestGroupTableProps {
  tasks: TaskBuildVariantField[];
}
const FailedTestGroupTable: React.FC<FailedTestGroupTableProps> = ({
  tasks,
}) => {
  const table = useTable<TaskBuildVariantField>({
    columns,
    data: tasks,
    enableColumnFilters: false,
  });
  return (
    <ViaBaseTable
      data-testid="failed-test-grouped-table"
      shouldAlternateRowColor
      table={table}
    />
  );
};

const columns: ViaColumnDef<TaskBuildVariantField>[] = [
  {
    header: "Task Name",
    accessorKey: "taskName",
    cell: ({
      row: {
        original: { id, taskName },
      },
    }) => (
      <Link
        className={styles.taskLink}
        href={getTaskRoute(id, { tab: TaskTab.Tests })}
        linkStyle="internal"
      >
        {taskName}
      </Link>
    ),
    enableSorting: true,
  },
  {
    header: "Build Variant",
    accessorKey: "buildVariant",
    enableSorting: true,
  },
  {
    header: "Failure Type",
    accessorKey: "displayStatus",
    meta: { width: "15%" },
    cell: ({ getValue }) => (
      <TaskStatusBadge status={getValue() as TaskStatus} />
    ),
  },
  {
    header: "Logs",
    meta: { width: "10%" },
    cell: ({ row }) => {
      const { urlParsley } = row.original.logs;
      return isValidHttpUrl(urlParsley) ? (
        <LinkButton href={urlParsley} size="small">
          Parsley
        </LinkButton>
      ) : null;
    },
  },
];

export default FailedTestGroupTable;
