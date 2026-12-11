import { Badge } from "@via-ds/components/badge";
import { Checkbox } from "@via-ds/components/checkbox";
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
  DisclosureTrigger,
} from "@via-ds/components/disclosure";
import styles from "./BuildVariantAccordion.module.css";
import { TaskStatusCheckboxContainer } from "./TaskStatusCheckboxContainer";

interface BuildVariantAccordionProps {
  displayName: string;
  selectedTasks: Set<string>;
  tasks: {
    id: string;
    baseStatus?: string;
    displayName: string;
    displayStatus: string;
  }[];
  toggleSelectedTask: (taskIds: string[], isParentCheckbox: boolean) => void;
}
export const BuildVariantAccordion: React.FC<BuildVariantAccordionProps> = ({
  displayName,
  selectedTasks,
  tasks,
  toggleSelectedTask,
}) => {
  const taskLength = tasks.length;
  const matchingTasks = countMatchingTasks(tasks, selectedTasks);
  return (
    <div className={styles.wrapper} data-testid="variant-accordion">
      <Disclosure>
        <DisclosureHeader>
          <DisclosureTrigger aria-label={`Toggle ${displayName} tasks`} />
          <Checkbox
            data-testid="variant-checkbox-select-all"
            isIndeterminate={matchingTasks > 0 && matchingTasks !== taskLength}
            isSelected={matchingTasks === taskLength}
            onChange={() =>
              toggleSelectedTask(
                tasks.map((task) => task.id),
                true,
              )
            }
          >
            {displayName}
            <span className={styles.badgeWrapper}>
              <Badge data-testid="task-status-badge">
                {matchingTasks} of {taskLength} Selected
              </Badge>
            </span>
          </Checkbox>
        </DisclosureHeader>
        <DisclosurePanel>
          <TaskStatusCheckboxContainer
            selectedTasks={selectedTasks}
            tasks={tasks}
            toggleSelectedTask={(taskId: string) =>
              toggleSelectedTask([taskId], false)
            }
          />
        </DisclosurePanel>
      </Disclosure>
    </div>
  );
};

const countMatchingTasks = (
  tasks: { id: string }[],
  selectedTasks: Set<string>,
): number => {
  let matchingTasks = 0;
  tasks.forEach((task) => {
    if (selectedTasks.has(task.id)) {
      matchingTasks += 1;
    }
  });
  return matchingTasks;
};
