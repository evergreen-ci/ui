import { useRef, useState } from "react";
import { useVersionAnalytics } from "analytics";
import {
  ButtonDropdown,
  DisabledItemTooltip,
  DropdownItem,
  usePopconfirmMenuItemProps,
} from "components/ButtonDropdown";
import { LinkToReconfigurePage } from "components/LinkToReconfigurePage";
import { SetPatchVisibility } from "components/PatchActionButtons";
import {
  UnscheduleTasksPopover,
  useUnscheduleVersionTasks,
} from "components/PatchActionPopovers";
import { ScheduleTasksDrawer } from "components/ScheduleTasksDrawer";
import { VersionRestartDrawer } from "components/VersionRestartDrawer";
import { DISABLED_PROJECT_MESSAGE } from "utils/disabledProject";

interface Props {
  hasVersion: boolean;
  isMergeQueuePatch: boolean;
  isPatchHidden: boolean;
  isProjectDisabled: boolean;
  patchId: string;
}
export const DropdownMenu: React.FC<Props> = ({
  hasVersion,
  isMergeQueuePatch,
  isPatchHidden,
  isProjectDisabled,
  patchId,
}) => {
  const { sendEvent } = useVersionAnalytics(patchId);
  const { loading: unscheduling, unschedule } = useUnscheduleVersionTasks(
    patchId,
    refetchQueries,
  );
  // Modals mount on first open and then stay, so their mutation callbacks still
  // run after they close while patch cards that were never opened carry no dialog.
  const [scheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const [scheduleDrawerMounted, setScheduleDrawerMounted] = useState(false);
  const [restartModalOpen, setRestartModalOpen] = useState(false);
  const [restartModalMounted, setRestartModalMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unschedulePopconfirmOpen, setUnschedulePopconfirmOpen] =
    useState(false);
  const unscheduleItemRef = useRef<HTMLDivElement>(null);
  const getItemProps = usePopconfirmMenuItemProps({
    isOpen: unschedulePopconfirmOpen,
    onClose: () => setUnschedulePopconfirmOpen(false),
  });

  const restartDisabled = !hasVersion || isMergeQueuePatch || isProjectDisabled;
  let restartMessage = "This patch cannot be restarted.";
  if (isMergeQueuePatch) {
    restartMessage = "GitHub merge queue patches cannot be restarted.";
  } else if (isProjectDisabled) {
    restartMessage = DISABLED_PROJECT_MESSAGE;
  }

  const dropdownItems = [
    <LinkToReconfigurePage
      key="reconfigure"
      disabled={isMergeQueuePatch}
      hasVersion={hasVersion}
      isProjectDisabled={isProjectDisabled}
      patchId={patchId}
    />,
    <DropdownItem
      key="schedule"
      data-testid="schedule-patch"
      isDisabled={!hasVersion || isProjectDisabled}
      onAction={() => {
        sendEvent({ name: "Viewed schedule tasks modal" });
        setScheduleDrawerMounted(true);
        setScheduleDrawerOpen(true);
      }}
    >
      <DisabledItemTooltip
        isDisabled={isProjectDisabled}
        message={DISABLED_PROJECT_MESSAGE}
      >
        Schedule
      </DisabledItemTooltip>
    </DropdownItem>,
    <DropdownItem
      key="unschedule"
      ref={unscheduleItemRef}
      data-testid="unschedule-patch"
      isDisabled={!hasVersion || unscheduling}
      {...getItemProps(
        "unschedule",
        () => setUnschedulePopconfirmOpen(true),
        unschedulePopconfirmOpen,
      )}
    >
      Unschedule all tasks
    </DropdownItem>,
    <DropdownItem
      key="restart"
      data-testid="restart-version"
      isDisabled={restartDisabled}
      onAction={() => {
        setRestartModalMounted(true);
        setRestartModalOpen(true);
      }}
    >
      <DisabledItemTooltip
        isDisabled={restartDisabled}
        message={restartMessage}
      >
        Restart
      </DisabledItemTooltip>
    </DropdownItem>,
    <SetPatchVisibility
      key="hide"
      isPatchHidden={isPatchHidden}
      patchId={patchId}
      refetchQueries={["UserPatches", "ProjectPatches"]}
    />,
  ];

  return (
    <>
      <ButtonDropdown
        data-testid="patch-card-dropdown"
        dropdownItems={dropdownItems}
        open={menuOpen}
        setOpen={(isOpen) => {
          setMenuOpen(isOpen);
          if (!isOpen) {
            setUnschedulePopconfirmOpen(false);
          }
        }}
      />
      {scheduleDrawerMounted && (
        <ScheduleTasksDrawer
          open={scheduleDrawerOpen}
          setOpen={setScheduleDrawerOpen}
          versionId={patchId}
        />
      )}
      {unschedulePopconfirmOpen && (
        <UnscheduleTasksPopover
          onConfirm={(abort) => {
            unschedule(abort);
            setUnschedulePopconfirmOpen(false);
            setMenuOpen(false);
          }}
          open
          refEl={unscheduleItemRef}
          setOpen={setUnschedulePopconfirmOpen}
        />
      )}
      {restartModalMounted && (
        <VersionRestartDrawer
          onCancel={() => setRestartModalOpen(false)}
          onOk={() => setRestartModalOpen(false)}
          refetchQueries={refetchQueries}
          versionId={patchId}
          visible={restartModalOpen}
        />
      )}
    </>
  );
};

const refetchQueries = ["Version"];
