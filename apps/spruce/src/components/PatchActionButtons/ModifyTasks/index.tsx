import { useState } from "react";
import { Button, Menu, MenuPopover, MenuRoot } from "@via-ds/components";
import CaretDown from "@via-ds/icons/CaretDown";
import { TaskError } from "gql/generated/types";
import { useTaskSelectionContext } from "pages/version/TaskSelection";
import styles from "./ModifyTasks.module.css";
import { ScheduleTasks } from "./ScheduleTasks";
import { TaskErrorsModal } from "./TaskErrorsModal";

interface ModifyTasksProps {
  versionId: string;
}

export const ModifyTasks: React.FC<ModifyTasksProps> = ({ versionId }) => {
  const { clearSelection, selectTasks, selectedCount, taskSelection } =
    useTaskSelectionContext();

  const [modalOpen, setModalOpen] = useState(false);
  const [taskErrors, setTaskErrors] = useState<TaskError[]>([]);

  return (
    <>
      <MenuRoot>
        <Button data-testid="modify-tasks" isDisabled={selectedCount === 0}>
          Modify tasks{" "}
          {selectedCount > 0 && (
            <span className={styles.tabularNums}>({selectedCount})</span>
          )}
          <CaretDown />
        </Button>
        <MenuPopover>
          <Menu aria-label="Modify tasks">
            <ScheduleTasks
              clearSelection={clearSelection}
              selectTasks={selectTasks}
              setModalOpen={setModalOpen}
              setTaskErrors={setTaskErrors}
              taskSelection={taskSelection}
              versionId={versionId}
            />
          </Menu>
        </MenuPopover>
      </MenuRoot>
      <TaskErrorsModal
        open={modalOpen}
        setOpen={setModalOpen}
        taskErrors={taskErrors}
      />
    </>
  );
};
