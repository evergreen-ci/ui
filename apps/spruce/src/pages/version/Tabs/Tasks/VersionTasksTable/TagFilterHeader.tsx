import { createContext, useContext } from "react";
import { PatchTasksQueryParams } from "types/task";
import { TagFilterPopover } from "./TagFilterPopover";

interface TagFiltersContextValue {
  onConfirm: (
    key: PatchTasksQueryParams.TaskTags | PatchTasksQueryParams.VariantTags,
    tags: string[],
  ) => void;
  taskTags: string[];
  variantTags: string[];
}

// Stable headers keep the popover open while chips are added or removed.
export const TagFiltersContext = createContext<TagFiltersContextValue | null>(
  null,
);

const TagFilterHeader: React.FC<{ kind: "task" | "variant" }> = ({ kind }) => {
  const filters = useContext(TagFiltersContext);
  if (!filters) {
    throw new Error("TagFilterHeader must be used within VersionTasksTable");
  }
  const isTask = kind === "task";
  return (
    <>
      {isTask ? "Name" : "Variant"}
      <TagFilterPopover
        kind={kind}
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
    </>
  );
};

export const TaskNameHeader: React.FC = () => <TagFilterHeader kind="task" />;
export const VariantHeader: React.FC = () => <TagFilterHeader kind="variant" />;
