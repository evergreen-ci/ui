import { TaskStatus } from "@evg-ui/lib/types/task";

export const statusColorMap: Record<TaskStatus, string> = {
  [TaskStatus.Succeeded]: "var(--via-color-green-500)",
  [TaskStatus.Started]: "var(--via-color-yellow-400)",
  [TaskStatus.Dispatched]: "var(--via-color-yellow-400)",
  [TaskStatus.SystemFailed]: "var(--via-color-purple-600)",
  [TaskStatus.SystemTimedOut]: "var(--via-color-purple-600)",
  [TaskStatus.SystemUnresponsive]: "var(--via-color-purple-600)",
  [TaskStatus.Failed]: "var(--via-color-red-400)",
  [TaskStatus.TaskTimedOut]: "var(--via-color-red-400)",
  [TaskStatus.TestTimedOut]: "var(--via-color-red-400)",
  [TaskStatus.KnownIssue]: "var(--via-color-red-100)",
  [TaskStatus.SetupFailed]: "var(--via-color-blue-400)",
  [TaskStatus.Unscheduled]: "var(--via-color-neutral-300)",
  [TaskStatus.Aborted]: "var(--via-color-neutral-300)",
  [TaskStatus.Blocked]: "var(--via-color-neutral-300)",
  [TaskStatus.Inactive]: "var(--via-color-neutral-300)",
  [TaskStatus.Undispatched]: "var(--via-color-neutral-500)",
  [TaskStatus.WillRun]: "var(--via-color-neutral-500)",
  [TaskStatus.Pending]: "var(--via-color-neutral-500)",
  [TaskStatus.Unstarted]: "var(--via-color-neutral-500)",
};
