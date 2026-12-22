import Cookies from "js-cookie";
import { useQueryParam } from "@evg-ui/lib/hooks";
import usePagination from "@evg-ui/lib/src/hooks/usePagination";
import { INCLUDE_NEVER_ACTIVATED_TASKS } from "constants/cookies";
import { TableQueryParams } from "constants/queryParams";
import {
  SortOrder,
  TaskSortCategory,
  VersionTasksQueryVariables,
} from "gql/generated/types";
import { PatchTasksQueryParams } from "types/task";
import { parseSortString } from "utils/queryString";

export const useQueryVariables = (
  versionId: string,
): VersionTasksQueryVariables => {
  const { limit, page } = usePagination();

  const [sorts] = useQueryParam<string | string[] | undefined>(
    TableQueryParams.Sorts,
    undefined,
  );
  const [variant] = useQueryParam<string>(PatchTasksQueryParams.Variant, "", {
    arrayFormat: "none",
  });
  const [taskName] = useQueryParam<string>(PatchTasksQueryParams.TaskName, "", {
    arrayFormat: "none",
  });
  const [taskTags] = useQueryParam<string[]>(
    PatchTasksQueryParams.TaskTags,
    [],
    {
      parseNumbers: false,
      parseBooleans: false,
    },
  );
  const [variantTags] = useQueryParam<string[]>(
    PatchTasksQueryParams.VariantTags,
    [],
    { parseNumbers: false, parseBooleans: false },
  );

  const [statuses] = useQueryParam<string[]>(
    PatchTasksQueryParams.Statuses,
    [],
  );
  const [baseStatuses] = useQueryParam<string[]>(
    PatchTasksQueryParams.BaseStatuses,
    [],
  );
  const [includeNeverActivatedTasks] = useQueryParam<boolean>(
    PatchTasksQueryParams.IncludeNeverActivatedTasks,
    Cookies.get(INCLUDE_NEVER_ACTIVATED_TASKS) === "true",
  );

  const sortsToApply: SortOrder[] = sorts
    ? parseSortString<"Key", "Direction", TaskSortCategory, SortOrder>(sorts, {
        sortByKey: "Key",
        sortDirKey: "Direction",
        sortCategoryEnum: TaskSortCategory,
      })
    : [];

  return {
    versionId,
    includeNeverActivatedTasks,
    taskFilterOptions: {
      variant,
      taskName,
      taskTags,
      variantTags,
      statuses,
      baseStatuses,
      sorts: sortsToApply,
      limit,
      page,
      includeNeverActivatedTasks,
    },
  };
};
