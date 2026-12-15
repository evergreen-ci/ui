import { useState } from "react";
import { ButtonDropdown } from "components/ButtonDropdown";
import { TaskError } from "gql/generated/types";
import { useTaskSelectionContext } from "pages/version/TaskSelection";
import styles from "./ModifyTasks.module.css";
import { ScheduleTasks } from "./ScheduleTasks";
import { TaskErrorsModal } from "./TaskErrorsModal";

interface ModifyTasksProps {
  versionId: string;
}

export const ModifyTasks: React.FC<ModifyTasksProps> = ({ versionId }) => {
  const { selectTasks, selectedCount, taskSelection } =
    useTaskSelectionContext();

  const [modalOpen, setModalOpen] = useState(false);
  const [taskErrors, setTaskErrors] = useState<TaskError[]>([]);

  return (
    <>
      <ButtonDropdown
        data-testid="modify-tasks"
        disabled={selectedCount === 0}
        dropdownItems={[
          <ScheduleTasks
            key="schedule-tasks"
            selectTasks={selectTasks}
            setModalOpen={setModalOpen}
            setTaskErrors={setTaskErrors}
            taskSelection={taskSelection}
            versionId={versionId}
          />,
        ]}
        label={
          <>
            Modify tasks{" "}
            {selectedCount > 0 && (
              <span className={styles.tabularNums}>({selectedCount})</span>
            )}
          </>
        }
      />
      <TaskErrorsModal
        open={modalOpen}
        setOpen={setModalOpen}
        taskErrors={taskErrors}
      />
    </>
  );
};
