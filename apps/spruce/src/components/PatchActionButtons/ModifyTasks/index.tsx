import { useRef, useState } from "react";
import {
  ButtonDropdown,
  DropdownItem,
  usePopconfirmMenuItemProps,
} from "components/ButtonDropdown";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { TaskError } from "gql/generated/types";
import { useTaskSelectionContext } from "pages/version/TaskSelection";
import styles from "./ModifyTasks.module.css";
import { ScheduleTasks } from "./ScheduleTasks";
import { TaskErrorsModal } from "./TaskErrorsModal";
import { UnscheduleTasks } from "./UnscheduleTasks";

const MAX_SELECTED_TASKS = 1000;

interface ModifyTasksProps {
  isProjectDisabled?: boolean;
  versionId: string;
}

export const ModifyTasks: React.FC<ModifyTasksProps> = ({
  isProjectDisabled = false,
  versionId,
}) => {
  const { selectTasks, selectedCount, taskSelection } =
    useTaskSelectionContext();

  const overSelectionLimit = selectedCount > MAX_SELECTED_TASKS;

  const [menuOpen, setMenuOpen] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [taskErrors, setTaskErrors] = useState<TaskError[]>([]);
  const [unscheduleOpen, setUnscheduleOpen] = useState(false);

  const openErrorModal = () => setErrorModalOpen(true);

  const closeMenu = () => {
    setUnscheduleOpen(false);
    setMenuOpen(false);
  };
  const unscheduleItemRef = useRef<HTMLDivElement>(null);
  const getItemProps = usePopconfirmMenuItemProps({
    isOpen: unscheduleOpen,
    onClose: () => setUnscheduleOpen(false),
  });

  return (
    <>
      <DisabledButtonTooltip
        isDisabled={overSelectionLimit}
        reason={`Please keep your selection under ${MAX_SELECTED_TASKS} tasks.`}
      >
        <ButtonDropdown
          data-testid="modify-tasks"
          disabled={selectedCount === 0 || overSelectionLimit}
          dropdownItems={[
            <ScheduleTasks
              key="schedule-tasks"
              isProjectDisabled={isProjectDisabled}
              openErrorModal={openErrorModal}
              selectTasks={selectTasks}
              setTaskErrors={setTaskErrors}
              taskSelection={taskSelection}
              versionId={versionId}
            />,
            <DropdownItem
              key="unschedule-tasks"
              ref={unscheduleItemRef}
              textValue="Unschedule tasks"
              {...getItemProps(
                "unschedule-tasks",
                () => setUnscheduleOpen(true),
                unscheduleOpen,
              )}
            >
              Unschedule tasks
            </DropdownItem>,
          ]}
          label={
            <>
              Modify tasks{" "}
              {selectedCount > 0 && (
                <span className={styles.tabularNums}>({selectedCount})</span>
              )}
            </>
          }
          open={menuOpen}
          setOpen={(isOpen) => {
            setMenuOpen(isOpen);
            if (!isOpen) {
              setUnscheduleOpen(false);
            }
          }}
          size="small"
        />
      </DisabledButtonTooltip>
      {unscheduleOpen && (
        <UnscheduleTasks
          onSubmit={closeMenu}
          open
          openErrorModal={openErrorModal}
          refEl={unscheduleItemRef}
          selectTasks={selectTasks}
          setOpen={setUnscheduleOpen}
          setTaskErrors={setTaskErrors}
          taskSelection={taskSelection}
          versionId={versionId}
        />
      )}
      <TaskErrorsModal
        open={errorModalOpen}
        setOpen={setErrorModalOpen}
        taskErrors={taskErrors}
      />
    </>
  );
};
