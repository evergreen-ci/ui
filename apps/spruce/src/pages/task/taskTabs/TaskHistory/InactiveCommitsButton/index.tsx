import { useState } from "react";
import { Button } from "@via-ds/components/button";
import ChevronDown from "@via-ds/icons/ChevronDown";
import ChevronRight from "@via-ds/icons/ChevronRight";
import pluralize from "pluralize";
import { useQueryParam } from "@evg-ui/lib/hooks";
import CommitDetailsCard from "../CommitDetailsCard";
import { useTaskHistoryContext } from "../context";
import { TaskHistoryOptions, TaskHistoryTask } from "../types";

interface Props {
  defaultOpen?: boolean;
  inactiveTasks: TaskHistoryTask[];
}
const InactiveCommitsButton: React.FC<Props> = ({
  defaultOpen = false,
  inactiveTasks,
}) => {
  const { expandedTasksMap, setExpandedTasksMap } = useTaskHistoryContext();
  const [failingTest] = useQueryParam<string>(
    TaskHistoryOptions.FailingTest,
    "",
  );
  const [isExpanded, setIsExpanded] = useState(defaultOpen);
  return (
    <>
      <span>
        <Button
          data-testid="collapsed-card"
          onPress={() => {
            const newMap = new Map(expandedTasksMap);
            inactiveTasks.forEach((i) => {
              if (isExpanded) {
                newMap.delete(i.id);
              } else {
                newMap.set(i.id, true);
              }
            });
            setExpandedTasksMap(newMap);
            setIsExpanded(!isExpanded);
          }}
          size="small"
        >
          {isExpanded ? <ChevronDown /> : <ChevronRight />}
          {inactiveTasks.length}{" "}
          {isExpanded
            ? "Expanded"
            : pluralize("Inactive Commit", inactiveTasks.length)}
        </Button>
      </span>
      {isExpanded &&
        inactiveTasks.map((inactiveTask) => (
          <CommitDetailsCard
            key={inactiveTask.id}
            isMatching={!failingTest}
            task={inactiveTask}
          />
        ))}
    </>
  );
};

export default InactiveCommitsButton;
