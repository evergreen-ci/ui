import { Skeleton } from "@via-ds/components/skeleton";
import { Body } from "@via-ds/components/typography";
import CommitDetailsCard from "../CommitDetailsCard";
import { stickyHeaderScrollOffset } from "../constants";
import { useTaskHistoryContext } from "../context";
import InactiveCommitsButton from "../InactiveCommitsButton";
import { GroupedTask } from "../types";
import DateSeparator from "./DateSeparator";
import styles from "./index.module.css";

interface CommitDetailsListProps {
  tasks: GroupedTask[];
  loading: boolean;
}

const CommitDetailsList: React.FC<CommitDetailsListProps> = ({
  loading,
  tasks,
}) => {
  const { expandedTasksMap } = useTaskHistoryContext();

  return (
    <div
      className={styles.commitList}
      data-testid="commit-details-list"
      style={
        {
          "--sticky-header-offset": `${stickyHeaderScrollOffset}px`,
        } as React.CSSProperties
      }
    >
      {loading ? (
        <Skeleton isLoading>
          <Body>Loading commit details</Body>
          <Body>Loading commit details</Body>
          <Body>Loading commit details</Body>
        </Skeleton>
      ) : (
        <>
          {tasks.map((t) => {
            const { commitCardRef, date, inactiveTasks, isMatching, task } = t;
            if (date) {
              return (
                <DateSeparator
                  key={`list-date-separator-${date}`}
                  date={date}
                />
              );
            } else if (task) {
              return (
                <CommitDetailsCard
                  key={task.id}
                  ref={commitCardRef}
                  isMatching={isMatching}
                  task={task}
                />
              );
            } else if (inactiveTasks) {
              return (
                <InactiveCommitsButton
                  key={`${inactiveTasks[0].id}-${inactiveTasks[inactiveTasks.length - 1].id}`}
                  defaultOpen={expandedTasksMap.get(inactiveTasks[0].id)}
                  inactiveTasks={inactiveTasks}
                />
              );
            }
            return null;
          })}
        </>
      )}
    </div>
  );
};

export default CommitDetailsList;
