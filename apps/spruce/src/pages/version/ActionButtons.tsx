import { useRef, useState } from "react";
import {
  ButtonDropdown,
  DropdownItem,
  usePopconfirmMenuItemProps,
} from "components/ButtonDropdown";
import { LinkToReconfigurePage } from "components/LinkToReconfigurePage";
import {
  AddNotification,
  IncludeNeverActivatedTasksToggle,
  ModifyTasks,
  RefreshGitHubStatuses,
  RestartPatch,
  ScheduleTasks,
} from "components/PatchActionButtons";
import {
  DisableTasksPopover,
  ScheduleUndispatchedBaseTasksPopover,
  UnscheduleTasksPopover,
  useDisableVersionTasks,
  useScheduleUndispatchedBaseTasks,
  useUnscheduleVersionTasks,
} from "components/PatchActionPopovers";
import SetPriority from "components/SetPriority";
import { PageButtonRow } from "components/styles";
import { showSelectableTaskRows } from "constants/featureFlags";
import { Requester } from "constants/requesters";

type VersionPopconfirm =
  | "disable"
  | "priority"
  | "scheduleBaseTasks"
  | "unschedule";

interface ActionButtonProps {
  activeTaskIds: string[];
  isPatch: boolean;
  requester: string;
  versionId: string;
}

export const ActionButtons: React.FC<ActionButtonProps> = ({
  activeTaskIds,
  isPatch,
  requester,
  versionId,
}) => {
  const { loading: unscheduling, unschedule } =
    useUnscheduleVersionTasks(versionId);
  const { disable, loading: disabling } = useDisableVersionTasks(versionId);
  const { loading: schedulingBaseTasks, schedule: scheduleBaseTasks } =
    useScheduleUndispatchedBaseTasks(versionId);
  const [priorityLoading, setPriorityLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [popconfirm, setPopconfirm] = useState<VersionPopconfirm | null>(null);
  const closeMenu = () => {
    setPopconfirm(null);
    setMenuOpen(false);
  };
  const disableItemRef = useRef<HTMLDivElement>(null);
  const priorityItemRef = useRef<HTMLDivElement>(null);
  const scheduleBaseTasksItemRef = useRef<HTMLDivElement>(null);
  const unscheduleItemRef = useRef<HTMLDivElement>(null);
  const getItemProps = usePopconfirmMenuItemProps({
    isOpen: popconfirm !== null,
    onClose: () => setPopconfirm(null),
  });
  const setOpenFor = (name: VersionPopconfirm) => (open: boolean) =>
    setPopconfirm(open ? name : null);
  const priorityProps = activeTaskIds.length
    ? { taskIds: activeTaskIds }
    : { versionId };
  const priorityLabel = activeTaskIds.length ? "task" : "patch";

  const isMergeQueuePatch = requester === Requester.GitHubMergeQueue;
  const isGitHubPR = requester === Requester.GitHubPR;
  const canRefreshGitHubStatuses = isMergeQueuePatch || isGitHubPR;

  const dropdownItems = [
    <LinkToReconfigurePage
      key="reconfigure"
      disabled={!isPatch || isMergeQueuePatch}
      patchId={versionId}
    />,
    <DropdownItem
      key="unschedule-tasks"
      ref={unscheduleItemRef}
      data-testid="unschedule-patch"
      isDisabled={unscheduling}
      {...getItemProps(
        "unschedule",
        () => setPopconfirm("unschedule"),
        popconfirm === "unschedule",
      )}
    >
      Unschedule all tasks
    </DropdownItem>,
    <DropdownItem
      key="disable-tasks"
      ref={disableItemRef}
      data-testid="disable"
      isDisabled={disabling}
      {...getItemProps(
        "disable",
        () => setPopconfirm("disable"),
        popconfirm === "disable",
      )}
    >
      Disable all tasks
    </DropdownItem>,
    <DropdownItem
      key="schedule-undispatched-base-tasks"
      ref={scheduleBaseTasksItemRef}
      isDisabled={!isPatch || schedulingBaseTasks}
      {...getItemProps(
        "scheduleBaseTasks",
        () => setPopconfirm("scheduleBaseTasks"),
        popconfirm === "scheduleBaseTasks",
      )}
    >
      Schedule failing base tasks
    </DropdownItem>,
    <DropdownItem
      key="priority"
      ref={priorityItemRef}
      data-testid="set-priority-menu-item"
      isDisabled={priorityLoading}
      {...getItemProps(
        "priority",
        () => setPopconfirm("priority"),
        popconfirm === "priority",
      )}
    >
      Set {priorityLabel} priority
      {activeTaskIds.length > 1 && ` (${activeTaskIds.length})`}
    </DropdownItem>,
    <RefreshGitHubStatuses
      key="refresh-github-statuses"
      disabled={!canRefreshGitHubStatuses}
      versionId={versionId}
    />,
    <IncludeNeverActivatedTasksToggle
      key="include-never-activated-tasks"
      versionId={versionId}
    />,
  ];

  return (
    <PageButtonRow>
      {showSelectableTaskRows && <ModifyTasks versionId={versionId} />}
      <ScheduleTasks versionId={versionId} />
      <RestartPatch
        disabled={isMergeQueuePatch}
        isMergeQueuePatch={isMergeQueuePatch}
        patchId={versionId}
        refetchQueries={["VersionTasks"]}
      />
      <AddNotification patchId={versionId} />
      <ButtonDropdown
        dropdownItems={dropdownItems}
        loading={false}
        open={menuOpen}
        setOpen={(isOpen) => {
          setMenuOpen(isOpen);
          if (!isOpen) {
            setPopconfirm(null);
          }
        }}
      />
      {popconfirm === "unschedule" && (
        <UnscheduleTasksPopover
          onConfirm={(abort) => {
            unschedule(abort);
            closeMenu();
          }}
          open
          refEl={unscheduleItemRef}
          setOpen={setOpenFor("unschedule")}
        />
      )}
      {popconfirm === "disable" && (
        <DisableTasksPopover
          onConfirm={() => {
            disable();
            closeMenu();
          }}
          open
          refEl={disableItemRef}
          setOpen={setOpenFor("disable")}
        />
      )}
      {popconfirm === "scheduleBaseTasks" && (
        <ScheduleUndispatchedBaseTasksPopover
          onConfirm={() => {
            scheduleBaseTasks();
            closeMenu();
          }}
          open
          refEl={scheduleBaseTasksItemRef}
          setOpen={setOpenFor("scheduleBaseTasks")}
        />
      )}
      <SetPriority
        {...priorityProps}
        onLoadingChange={setPriorityLoading}
        onOpenChange={setOpenFor("priority")}
        onSubmit={closeMenu}
        open={popconfirm === "priority"}
        refEl={priorityItemRef}
      />
    </PageButtonRow>
  );
};
