import Calendar from "@via-ds/icons/Calendar";
import Checkmark from "@via-ds/icons/Checkmark";
import ClockWithArrow from "@via-ds/icons/ClockWithArrow";
import NotAllowed from "@via-ds/icons/NotAllowed";
import Refresh from "@via-ds/icons/Refresh";
import Settings from "@via-ds/icons/Settings";
import Wrench from "@via-ds/icons/Wrench";
import X from "@via-ds/icons/X";
import { Icon } from "@evg-ui/lib/components/Icon";
import { TaskStatus } from "@evg-ui/lib/types/task";

interface ExecutionStatusIconProps {
  status: string;
}

export const ExecutionStatusIcon: React.FC<ExecutionStatusIconProps> = ({
  status,
}) => {
  switch (status) {
    case TaskStatus.Succeeded:
      return <Checkmark fill="var(--via-color-green-500)" />;
    case TaskStatus.Failed:
      return <X fill="var(--via-color-red-400)" />;
    case TaskStatus.KnownIssue:
      return <Icon fill="var(--via-color-red-400)" glyph="KnownFailure" />;
    case TaskStatus.Dispatched:
    case TaskStatus.Started:
      return <Refresh fill="var(--via-color-yellow-400)" />;
    case TaskStatus.SetupFailed:
      return <Wrench fill="var(--via-color-blue-400)" />;
    case TaskStatus.SystemUnresponsive:
    case TaskStatus.SystemTimedOut:
    case TaskStatus.SystemFailed:
      return <Settings fill="var(--via-color-purple-600)" />;
    case TaskStatus.TestTimedOut:
    case TaskStatus.TaskTimedOut:
      return <ClockWithArrow fill="var(--via-color-red-400)" />;
    case TaskStatus.Aborted:
    case TaskStatus.Blocked:
    case TaskStatus.Unscheduled:
    case TaskStatus.Inactive:
    case TaskStatus.Undispatched:
      return <NotAllowed fill="var(--via-color-neutral-300)" />;
    case TaskStatus.WillRun:
    case TaskStatus.Pending:
    case TaskStatus.Unstarted:
      return <Calendar fill="var(--via-color-neutral-600)" />;
    default:
      return null;
  }
};

// @ts-expect-error: Must set this property in order to render icons in ExecutionSelector.
ExecutionStatusIcon.isGlyph = true;
