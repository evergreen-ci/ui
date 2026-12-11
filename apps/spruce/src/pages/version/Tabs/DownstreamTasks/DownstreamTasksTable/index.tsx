import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ColumnFiltersState,
  SortingState,
  TableControl,
  TableWrapper,
  ViaBaseTable,
  onChangeHandler,
  useTable,
} from "@evg-ui/lib/components/Table";
import { TablePlaceholder } from "@evg-ui/lib/components/Table/TablePlaceholder";
import { usePatchAnalytics, useVersionAnalytics } from "analytics";
import { getColumnsTemplate } from "components/TasksTable/Columns";
import { TaskTableInfo } from "components/TasksTable/types";
import { slugs } from "constants/routes";
import { SortDirection, TaskSortCategory } from "gql/generated/types";
import { useTaskStatuses } from "hooks";
import { Action } from "../state";

const defaultSorting: SortingState = [
  { id: TaskSortCategory.Status, desc: false },
  { id: TaskSortCategory.BaseStatus, desc: true },
];

interface DownstreamTasksTableProps {
  childPatchId: string;
  count: number;
  dispatch: (action: Action) => void;
  isPatch?: boolean;
  limit: number;
  loading: boolean;
  page: number;
  taskCount: number;
  tasks: TaskTableInfo[];
}

const DownstreamTasksTable: React.FC<DownstreamTasksTableProps> = ({
  childPatchId,
  count,
  dispatch,
  isPatch,
  limit,
  loading,
  page,
  taskCount,
  tasks,
}) => {
  const { [slugs.versionId]: versionId } = useParams<{
    [slugs.versionId]: string;
  }>();
  const { sendEvent: sendPatchEvent } = usePatchAnalytics(
    isPatch === true && versionId ? versionId : "",
  );
  const { sendEvent: sendVersionEvent } = useVersionAnalytics(
    isPatch === false && versionId ? versionId : "",
  );

  const sendEvent = isPatch ? sendPatchEvent : sendVersionEvent;

  const { baseStatuses: baseStatusOptions, currentStatuses: statusOptions } =
    useTaskStatuses({ versionId: childPatchId });

  const onFilterChange = (filterState: ColumnFiltersState) => {
    filterState.forEach(({ id, value }) => {
      if (id === TaskSortCategory.Name) {
        dispatch({ type: "setTaskName", task: value as string });
      } else if (id === TaskSortCategory.Status) {
        dispatch({ type: "setStatuses", statuses: value as string[] });
      } else if (id === TaskSortCategory.BaseStatus) {
        dispatch({ type: "setBaseStatuses", baseStatuses: value as string[] });
      } else if (id === TaskSortCategory.Variant) {
        dispatch({ type: "setVariant", variant: value as string });
      }
    });
    sendEvent({
      name: "Filtered downstream tasks table",
      "filter.by": Object.keys(filterState),
    });
  };

  const onSortingChange = (sortingState: SortingState) => {
    const updatedSorts = sortingState.map(({ desc, id }) => ({
      Key: id as TaskSortCategory,
      Direction: desc ? SortDirection.Desc : SortDirection.Asc,
    }));
    dispatch({ type: "setSorts", sorts: updatedSorts });
    sendEvent({
      name: "Sorted downstream tasks table",
      "sort.by": sortingState.map(({ id }) => id as TaskSortCategory),
    });
  };

  const columns = useMemo(
    () =>
      getColumnsTemplate({
        baseStatusOptions,
        statusOptions,
        isPatch,
      }),
    [baseStatusOptions, statusOptions, isPatch],
  );

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>(defaultSorting);

  const table = useTable<TaskTableInfo>({
    columns,
    data: tasks ?? [],
    defaultColumn: {
      enableMultiSort: true,
      sortDescFirst: false, // Handle bug in sorting order (https://github.com/TanStack/table/issues/4289)
    },
    isMultiSortEvent: () => true, // Override default requirement for shift-click to multisort.
    maxMultiSortColCount: 2,
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,
    state: {
      columnFilters,
      sorting,
    },
    onColumnFiltersChange: onChangeHandler<ColumnFiltersState>(
      setColumnFilters,
      onFilterChange,
    ),
    onSortingChange: onChangeHandler<SortingState>(setSorting, onSortingChange),
    getSubRows: (row) => row.executionTasksFull || [],
  });

  return (
    <TableWrapper
      controls={
        <TableControl
          filteredCount={count}
          limit={limit}
          loading={loading}
          onClear={() => {
            dispatch({ type: "clearAllFilters" });
            setColumnFilters([]);
            setSorting(defaultSorting);
          }}
          onPageChange={(p: number) => dispatch({ type: "setPage", page: p })}
          onPageSizeChange={(l: number) =>
            dispatch({ type: "setLimit", limit: l })
          }
          page={page}
          totalCount={taskCount}
        />
      }
    >
      <ViaBaseTable
        data-testid="downstream-tasks-table"
        emptyComponent={<TablePlaceholder message="No tasks found." />}
        loading={loading}
        shouldAlternateRowColor
        table={table}
      />
    </TableWrapper>
  );
};

export default DownstreamTasksTable;
