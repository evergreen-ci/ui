import { TaskBuildVariantField } from "../types";
import FailedTestGroup from "./FailedTestGroup";
import styles from "./index.module.css";

interface GroupedTestMapListProps {
  groupedTestsMapEntries: [string, TaskBuildVariantField[]][];
}
const GroupedTestMapList: React.FC<GroupedTestMapListProps> = ({
  groupedTestsMapEntries,
}) => (
  <div className={styles.groups}>
    {groupedTestsMapEntries.map(([testName, tasks]) => (
      <FailedTestGroup key={testName} tasks={tasks} testName={testName} />
    ))}
  </div>
);

export default GroupedTestMapList;
