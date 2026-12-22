import { Card } from "@via-ds/components/card";
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
  DisclosureTrigger,
} from "@via-ds/components/disclosure";
import TaskStatusBadge from "@evg-ui/lib/components/Badge/TaskStatusBadge";
import { TaskStatus } from "@evg-ui/lib/types/task";
import { TaskBuildVariantField } from "../../types";
import styles from "../index.module.css";
import FailedTestGroupTable from "./FailedTestGroupTable";

interface FailedTestGroupProps {
  testName: string;
  tasks: TaskBuildVariantField[];
}

const FailedTestGroup: React.FC<FailedTestGroupProps> = ({
  tasks,
  testName,
}) => {
  const statusMap = countStatuses(tasks);
  const sortedStatuses = Object.entries(statusMap).sort((a, b) =>
    a[0].localeCompare(b[0]),
  );
  return (
    <Disclosure>
      <DisclosureHeader>
        <DisclosureTrigger>
          <span className={styles.groupHeader}>
            <span className={styles.testName}>{testName}</span>
            {sortedStatuses.map(([status, count]) => (
              <TaskStatusBadge
                key={status}
                status={status as TaskStatus}
                taskCount={count}
              />
            ))}
          </span>
        </DisclosureTrigger>
      </DisclosureHeader>
      <DisclosurePanel>
        <Card className={styles.groupDetails}>
          <FailedTestGroupTable tasks={tasks} />
        </Card>
      </DisclosurePanel>
    </Disclosure>
  );
};

/**
 * `countStatuses` counts the number of tasks with each status
 * @param tasks - list of tasks
 * @returns - object with status as key and count as value
 */
const countStatuses = (tasks: TaskBuildVariantField[]) => {
  const statuses = tasks.reduce(
    (acc, task) => {
      const { displayStatus } = task;
      if (acc[displayStatus]) {
        acc[displayStatus] += 1;
      } else {
        acc[displayStatus] = 1;
      }
      return acc;
    },
    {} as Record<string, number>,
  );
  return statuses;
};

export default FailedTestGroup;
