import {
  AccordionItem,
  AccordionItemHeader,
  AccordionItemPanel,
  AccordionItemTrigger,
} from "@via-ds/components/accordion";
import { Badge } from "@via-ds/components/badge";
import { Checkbox } from "@via-ds/components/checkbox";
import { Text } from "@via-ds/components/typography";
import styles from "./BuildVariantAccordionItem.module.css";
import { TaskStatusCheckboxContainer } from "./TaskStatusCheckboxContainer";

interface BuildVariantAccordionItemProps {
  displayName: string;
  id: string;
  selectedTasks: Set<string>;
  tasks: {
    id: string;
    baseStatus?: string;
    displayName: string;
    displayStatus: string;
  }[];
  toggleSelectedTask: (taskIds: string[], isParentCheckbox: boolean) => void;
}
export const BuildVariantAccordionItem: React.FC<
  BuildVariantAccordionItemProps
> = ({ displayName, id, selectedTasks, tasks, toggleSelectedTask }) => {
  const taskLength = tasks.length;
  const matchingTasks = countMatchingTasks(tasks, selectedTasks);
  return (
    <AccordionItem
      className={styles.wrapper}
      data-testid="variant-accordion"
      id={id}
    >
      <AccordionItemHeader>
        <AccordionItemTrigger aria-label={`Toggle ${displayName} tasks`} />
        <Checkbox
          className={styles.checkbox}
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
          <Text elementType="span">{displayName}</Text>
          <span className={styles.badgeWrapper}>
            <Badge data-testid="task-status-badge">
              {matchingTasks} of {taskLength} Selected
            </Badge>
          </span>
        </Checkbox>
      </AccordionItemHeader>
      <AccordionItemPanel className={styles.panel}>
        <TaskStatusCheckboxContainer
          selectedTasks={selectedTasks}
          tasks={tasks}
          toggleSelectedTask={(taskId: string) =>
            toggleSelectedTask([taskId], false)
          }
        />
      </AccordionItemPanel>
    </AccordionItem>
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
