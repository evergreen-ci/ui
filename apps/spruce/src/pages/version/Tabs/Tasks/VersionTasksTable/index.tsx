import { useCallback, useMemo, useState } from "react";
import {
  ColumnFiltersState,
  OnChangeFn,
  RowSelectionState,
  SortingState,
  TableControl,
  TablePlaceholder,
  TableWrapper,
  ViaBaseTable,
  ViaColumnDef,
  onChangeHandler,
  useTable,
} from "@evg-ui/lib/components/Table";
import { useQueryParam, useQueryParams } from "@evg-ui/lib/hooks";
import { getLocalStorageBoolean } from "@evg-ui/lib/utils/localStorage";
import { useVersionAnalytics } from "analytics";
import { getColumnsTemplate } from "components/TasksTable/Columns";
import { getSelectColumn } from "components/TasksTable/SelectColumn";
import { TaskTableInfo } from "components/TasksTable/types";
import { DISABLE_TASK_REVIEW } from "constants/cookies";
import { showSelectableTaskRows } from "constants/featureFlags";
import { TableQueryParams } from "constants/queryParams";
import { SortDirection, TaskSortCategory } from "gql/generated/types";
import { useTableSort, useTaskStatuses } from "hooks";
import { PatchTasksQueryParams } from "types/task";
import { parseSortString } from "utils/queryString";
import {
  defaultSorting,
  emptyFilterQueryParams,
  mapIdToFilterParam,
} from "./constants";
import { TagFilterPopover } from "./TagFilterPopover";

const getTaskRowId = (taskId: string, parentRowId?: string) =>
  parentRowId ? `${parentRowId}.${taskId}` : taskId;

const tagQueryParamOptions = { parseNumbers: false, parseBooleans: false };
const tagColumnLabels: Record<string, string> = {
  [TaskSortCategory.Name]: "Name",
  [TaskSortCategory.Variant]: "Variant",
};

// Create a more specific enum because duration is not a valid category to sort / filter by in the tasks table.
enum VersionTaskCategory {
  BaseStatus = TaskSortCategory.BaseStatus,
  Name = TaskSortCategory.Name,
  Status = TaskSortCategory.Status,
  Variant = TaskSortCategory.Variant,
}

interface VersionTasksTableQueryParams {
  [PatchTasksQueryParams.TaskName]?: string;
  [PatchTasksQueryParams.Statuses]?: string | string[];
  [PatchTasksQueryParams.BaseStatuses]?: string | string[];
  [PatchTasksQueryParams.Variant]?: string;
  [TableQueryParams.Sorts]?: string | string[];
}

interface VersionTasksTableProps {
  clearQueryParams: () => void;
  filteredCount: number;
  isPatch: boolean;
  isRowSelected: (taskId: string) => boolean;
  limit: number;
  loading: boolean;
  onFilterChange: () => void;
  onToggleAll: () => void;
  onToggleRows: (taskIds: string[]) => void;
  page: number;
  selectedCount: number;
  tasks: TaskTableInfo[];
  totalCount: number;
  versionId: string;
}

export const VersionTasksTable: React.FC<VersionTasksTableProps> = ({
  clearQueryParams,
  filteredCount,
  isPatch,
  isRowSelected,
  limit,
  loading,
  onFilterChange,
  onToggleAll,
  onToggleRows,
  page,
  selectedCount,
  tasks,
  totalCount,
  versionId,
}) => {
  const [queryParams, setQueryParams] = useQueryParams();
  const [taskTags] = useQueryParam<string[]>(
    PatchTasksQueryParams.TaskTags,
    [],
    tagQueryParamOptions,
  );
  const [variantTags] = useQueryParam<string[]>(
    PatchTasksQueryParams.VariantTags,
    [],
    tagQueryParamOptions,
  );
  const { sendEvent } = useVersionAnalytics(versionId);
  const taskReviewEnabled = !getLocalStorageBoolean(DISABLE_TASK_REVIEW, false);

  const { baseStatuses: baseStatusOptions, currentStatuses: statusOptions } =
    useTaskStatuses({ versionId });

  const { initialFilters, initialSorting } = getInitialState(queryParams);

  const allSelected = filteredCount > 0 && selectedCount === filteredCount;
  const someSelected = selectedCount > 0;

  const updateTagFilter = useCallback(
    (
      key: PatchTasksQueryParams.TaskTags | PatchTasksQueryParams.VariantTags,
      tag: string,
    ) => {
      onFilterChange();
      setQueryParams((current) => ({
        ...current,
        page: "0",
        [key]: tag ? [tag] : undefined,
      }));
      sendEvent({ name: "Filtered tasks table", "filter.by": [key] });
    },
    [onFilterChange, sendEvent, setQueryParams],
  );

  // Stable header components keep status updates from closing the tag popovers.
  const renderTaskNameHeader = useCallback(
    () => (
      <>
        Name
        <TagFilterPopover
          kind="task"
          onConfirm={(tag) =>
            updateTagFilter(PatchTasksQueryParams.TaskTags, tag)
          }
          value={taskTags.join(", ")}
        />
      </>
    ),
    [taskTags, updateTagFilter],
  );
  const renderVariantHeader = useCallback(
    () => (
      <>
        Variant
        <TagFilterPopover
          kind="variant"
          onConfirm={(tag) =>
            updateTagFilter(PatchTasksQueryParams.VariantTags, tag)
          }
          value={variantTags.join(", ")}
        />
      </>
    ),
    [updateTagFilter, variantTags],
  );

  const columns = useMemo(
    () => [
      ...(showSelectableTaskRows
        ? [getSelectColumn({ allSelected, onToggleAll, someSelected })]
        : []),
      ...getColumnsTemplate({
        baseStatusOptions,
        statusOptions,
        isPatch,
        onClickTaskLink: (taskId: string, status?: string) =>
          sendEvent({
            name: "Clicked task table task link",
            "task.id": taskId,
            "task.status": status ?? "",
          }),
        onClickTaskStatusBadge: (
          taskId: string,
          status: string,
          column: string,
        ) =>
          sendEvent({
            name: "Clicked task table status badge",
            "task.id": taskId,
            "task.status": status,
            column: column,
          }),
      }).map<ViaColumnDef<TaskTableInfo>>((column) => {
        if (
          column.id !== TaskSortCategory.Name &&
          column.id !== TaskSortCategory.Variant
        ) {
          return column;
        }
        return {
          ...column,
          id: column.id,
          header:
            column.id === TaskSortCategory.Name
              ? renderTaskNameHeader
              : renderVariantHeader,
        };
      }),
    ],
    [
      allSelected,
      baseStatusOptions,
      isPatch,
      onToggleAll,
      sendEvent,
      someSelected,
      statusOptions,
      renderTaskNameHeader,
      renderVariantHeader,
    ],
  );

  const [columnFilters, setColumnFilters] =
    useState<ColumnFiltersState>(initialFilters);

  const [sorting, setSorting] = useState<SortingState>(initialSorting);

  const updateFilters = (filterState: ColumnFiltersState) => {
    onFilterChange();
    const updatedParams: Record<string, unknown> = {
      ...queryParams,
      page: "0",
      ...emptyFilterQueryParams,
    };
    filterState.forEach(({ id, value }) => {
      const key = mapIdToFilterParam[id as VersionTaskCategory];
      updatedParams[key] = value;
    });
    setQueryParams(updatedParams);
    sendEvent({
      name: "Filtered tasks table",
      "filter.by": Object.keys(filterState),
    });
  };

  const updateSorting = useTableSort({
    sendAnalyticsEvents: (sorter: SortingState) =>
      sendEvent({
        name: "Sorted tasks table",
        "sort.by": sorter.map(({ id }) => id as TaskSortCategory),
      }),
  });

  const taskRows = useMemo(
    () =>
      tasks.flatMap((task) => [
        { taskId: task.id, rowId: getTaskRowId(task.id) },
        ...(task.executionTasksFull ?? []).map((executionTask) => ({
          taskId: executionTask.id,
          rowId: getTaskRowId(executionTask.id, task.id),
        })),
      ]),
    [tasks],
  );

  const rowSelection = useMemo(
    () =>
      Object.fromEntries(
        taskRows
          .filter(({ taskId }) => isRowSelected(taskId))
          .map(({ rowId }) => [rowId, true]),
      ),
    [isRowSelected, taskRows],
  );

  const updateSelection: OnChangeFn<RowSelectionState> = (updater) => {
    const nextRowSelection =
      typeof updater === "function" ? updater(rowSelection) : updater;
    const changedRows = taskRows.filter(
      ({ rowId, taskId }) =>
        !!nextRowSelection[rowId] !== isRowSelected(taskId),
    );
    onToggleRows(changedRows.map(({ taskId }) => taskId));
  };

  const table = useTable<TaskTableInfo>({
    columns,
    data: tasks ?? [],
    defaultColumn: {
      enableMultiSort: true,
      // Handle bug in sorting order (https://github.com/TanStack/table/issues/4289)
      sortDescFirst: false,
    },
    getRowId: (originalRow, _index, parentRow) =>
      getTaskRowId(originalRow.id, parentRow?.id),
    initialState: {
      columnVisibility: { reviewed: taskReviewEnabled },
    },
    isMultiSortEvent: () => true, // Override default requirement for shift-click to multisort.
    state: {
      columnFilters,
      rowSelection,
      sorting,
    },
    maxMultiSortColCount: 2,
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,
    onColumnFiltersChange: onChangeHandler<ColumnFiltersState>(
      setColumnFilters,
      (updatedState) => updateFilters(updatedState),
    ),
    onRowSelectionChange: updateSelection,
    onSortingChange: onChangeHandler<SortingState>(setSorting, updateSorting),
    getSubRows: (row) => row.executionTasksFull || [],
  });

  return (
    <TableWrapper
      controls={
        <TableControl
          filteredCount={filteredCount}
          limit={limit}
          loading={loading}
          onClear={() => {
            setColumnFilters([]);
            setSorting(defaultSorting);
            clearQueryParams();
          }}
          onPageSizeChange={(size: number) =>
            sendEvent({ name: "Changed page size", "page.size": size })
          }
          page={page}
          selectedCount={showSelectableTaskRows ? selectedCount : undefined}
          totalCount={totalCount}
        />
      }
      shouldShowBottomTableControl={limit > 10}
    >
      <ViaBaseTable
        data-loading={loading}
        data-testid="tasks-table"
        emptyComponent={<TablePlaceholder message="No tasks found." />}
        formatSortLabel={({ columnName }) =>
          `Sort by ${tagColumnLabels[columnName] ?? columnName}`
        }
        loading={loading}
        loadingRows={limit}
        shouldAlternateRowColor
        table={table}
      />
    </TableWrapper>
  );
};

export const getInitialState = (
  queryParams: VersionTasksTableQueryParams,
): {
  initialFilters: ColumnFiltersState;
  initialSorting: SortingState;
} => {
  const taskName = queryParams[PatchTasksQueryParams.TaskName];
  const statuses = queryParams[PatchTasksQueryParams.Statuses];
  const baseStatuses = queryParams[PatchTasksQueryParams.BaseStatuses];
  const variant = queryParams[PatchTasksQueryParams.Variant];
  const sorts = queryParams[TableQueryParams.Sorts];

  const initialFilters = [];

  if (taskName) {
    initialFilters.push({
      id: VersionTaskCategory.Name,
      value: taskName,
    });
  }
  if (statuses) {
    initialFilters.push({
      id: VersionTaskCategory.Status,
      value: Array.isArray(statuses) ? statuses : [statuses],
    });
  }
  if (baseStatuses) {
    initialFilters.push({
      id: VersionTaskCategory.BaseStatus,
      value: Array.isArray(baseStatuses) ? baseStatuses : [baseStatuses],
    });
  }
  if (variant) {
    initialFilters.push({ id: VersionTaskCategory.Variant, value: variant });
  }

  const parsedSorts = sorts
    ? parseSortString(sorts, {
        sortByKey: "sortCategory",
        sortDirKey: "direction",
        sortCategoryEnum: VersionTaskCategory,
      })
    : [];

  return {
    initialSorting: parsedSorts.length
      ? parsedSorts.map(({ direction, sortCategory }) => ({
          id: sortCategory,
          desc: direction === SortDirection.Desc,
        }))
      : defaultSorting,
    initialFilters,
  };
};
