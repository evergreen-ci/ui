import { ButtonDropdown } from "components/LegacyButtonDropdown";
import { LinkToReconfigurePage } from "components/LinkToReconfigurePage";
import {
  AddNotification,
  DisableTasks,
  IncludeNeverActivatedTasksToggle,
  ModifyTasks,
  RefreshGitHubStatuses,
  RestartPatch,
  ScheduleTasks,
  ScheduleUndispatchedBaseTasks,
  UnscheduleTasks,
} from "components/PatchActionButtons";
import SetPriority from "components/SetPriority/LegacySetPriority";
import { PageButtonRow } from "components/styles";
import { showSelectableTaskRows } from "constants/featureFlags";
import { Requester } from "constants/requesters";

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
  const priorityProps = activeTaskIds.length
    ? { taskIds: activeTaskIds }
    : { versionId };

  const isMergeQueuePatch = requester === Requester.GitHubMergeQueue;
  const isGitHubPR = requester === Requester.GitHubPR;
  const canRefreshGitHubStatuses = isMergeQueuePatch || isGitHubPR;

  const dropdownItems = [
    <LinkToReconfigurePage
      key="reconfigure"
      disabled={!isPatch || isMergeQueuePatch}
      patchId={versionId}
    />,
    <UnscheduleTasks key="unschedule-tasks" versionId={versionId} />,
    <DisableTasks key="disable-tasks" versionId={versionId} />,
    <ScheduleUndispatchedBaseTasks
      key="schedule-undispatched-base-tasks"
      disabled={!isPatch}
      versionId={versionId}
    />,
    <SetPriority key="priority" {...priorityProps} />,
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
      <ScheduleTasks isButton versionId={versionId} />
      <RestartPatch
        disabled={isMergeQueuePatch}
        isButton
        isMergeQueuePatch={isMergeQueuePatch}
        patchId={versionId}
        refetchQueries={["VersionTasks"]}
      />
      <AddNotification patchId={versionId} />
      <ButtonDropdown dropdownItems={dropdownItems} loading={false} />
    </PageButtonRow>
  );
};
