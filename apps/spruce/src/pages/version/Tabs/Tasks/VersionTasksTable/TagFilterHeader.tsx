import { HeaderContext, RowData } from "@tanstack/react-table";
import { ViaTableDataType } from "@via-ds/components/table";
import { TaskTableInfo } from "components/TasksTable/types";
import { TaskSortCategory } from "gql/generated/types";
import { PatchTasksQueryParams } from "types/task";
import { TagFilterPopover } from "./TagFilterPopover";

interface TagFilters {
  onConfirm: (
    key: PatchTasksQueryParams.TaskTags | PatchTasksQueryParams.VariantTags,
    tags: string[],
  ) => void;
  taskTags: string[];
  variantTags: string[];
}

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    versionTaskTagFilters?: TagFilters;
  }
}

type TaskTableHeaderProps = HeaderContext<
  ViaTableDataType<TaskTableInfo>,
  unknown
>;

export const renderTagFilterHeader = ({
  column,
  table,
}: TaskTableHeaderProps) => {
  const filters = table.options.meta?.versionTaskTagFilters;
  const isTask = column.id === TaskSortCategory.Name;
  return (
    <>
      {isTask ? "Name" : "Variant"}
      {filters && (
        <TagFilterPopover
          kind={isTask ? "task" : "variant"}
          onConfirm={(tags) =>
            filters.onConfirm(
              isTask
                ? PatchTasksQueryParams.TaskTags
                : PatchTasksQueryParams.VariantTags,
              tags,
            )
          }
          value={isTask ? filters.taskTags : filters.variantTags}
        />
      )}
    </>
  );
};
