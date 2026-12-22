import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { TaskStatus, TaskStatusUmbrella } from "@evg-ui/lib/types/task";
import { groupStatusesByUmbrellaStatus } from "./groupStatusesByUmbrellaStatus";

describe("groupStatusesByUmbrellaStatus", () => {
  it("separates statuses into groups based on umbrella status", () => {
    const tasks = [
      { status: TaskStatus.Succeeded, count: 6 },
      { status: TaskStatus.Failed, count: 2 },
      { status: TaskStatus.Dispatched, count: 4 },
      { status: TaskStatus.Started, count: 5 },
    ];

    expect(groupStatusesByUmbrellaStatus(tasks)).toStrictEqual({
      stats: [
        {
          count: 6,
          statuses: [taskStatusToCopy[TaskStatus.Succeeded]],
          color: "var(--via-color-green-500)",
          umbrellaStatus: TaskStatus.Succeeded,
          statusCounts: { [TaskStatus.Succeeded]: 6 },
        },
        {
          count: 2,
          statuses: [taskStatusToCopy[TaskStatus.Failed]],
          color: "var(--via-color-red-400)",
          umbrellaStatus: TaskStatusUmbrella.Failed,
          statusCounts: { failed: 2 },
        },
        {
          count: 9,
          statuses: [
            taskStatusToCopy[TaskStatus.Dispatched],
            taskStatusToCopy[TaskStatus.Started],
          ],
          color: "var(--via-color-yellow-400)",
          umbrellaStatus: TaskStatusUmbrella.Running,
          statusCounts: { [TaskStatus.Dispatched]: 4, [TaskStatus.Started]: 5 },
        },
      ],
      max: 9,
      total: 17,
    });
  });

  it("groups different statuses to the same color", () => {
    const tasks = [
      { status: TaskStatus.TestTimedOut, count: 6 },
      { status: TaskStatus.Failed, count: 2 },
      { status: TaskStatus.Dispatched, count: 4 },
      { status: TaskStatus.WillRun, count: 2 },
      { status: TaskStatus.SystemTimedOut, count: 5 },
      { status: TaskStatus.SystemUnresponsive, count: 2 },
    ];

    expect(groupStatusesByUmbrellaStatus(tasks)).toStrictEqual({
      stats: [
        {
          count: 8,
          statuses: [
            taskStatusToCopy[TaskStatus.TestTimedOut],
            taskStatusToCopy[TaskStatus.Failed],
          ],
          color: "var(--via-color-red-400)",
          umbrellaStatus: TaskStatusUmbrella.Failed,
          statusCounts: {
            [TaskStatus.TestTimedOut]: 6,
            [TaskStatus.Failed]: 2,
          },
        },
        {
          count: 7,
          statuses: [
            taskStatusToCopy[TaskStatus.SystemTimedOut],
            taskStatusToCopy[TaskStatus.SystemUnresponsive],
          ],
          color: "var(--via-color-purple-600)",
          umbrellaStatus: TaskStatusUmbrella.SystemFailure,
          statusCounts: {
            [TaskStatus.SystemTimedOut]: 5,
            [TaskStatus.SystemUnresponsive]: 2,
          },
        },
        {
          count: 4,
          statuses: [taskStatusToCopy[TaskStatus.Dispatched]],
          color: "var(--via-color-yellow-400)",
          umbrellaStatus: TaskStatusUmbrella.Running,
          statusCounts: { [TaskStatus.Dispatched]: 4 },
        },
        {
          count: 2,
          statuses: [taskStatusToCopy[TaskStatus.WillRun]],
          color: "var(--via-color-neutral-400)",
          umbrellaStatus: TaskStatusUmbrella.Scheduled,
          statusCounts: { [TaskStatus.WillRun]: 2 },
        },
      ],
      max: 8,
      total: 21,
    });
  });

  it("returns the overall maximum and total", () => {
    const tasks = [
      { status: TaskStatus.TaskTimedOut, count: 6 },
      { status: TaskStatus.Succeeded, count: 4 },
      { status: TaskStatus.Started, count: 3 },
      { status: TaskStatus.SystemFailed, count: 5 },
      { status: TaskStatus.Unscheduled, count: 2 },
      { status: TaskStatus.SetupFailed, count: 3 },
      { status: TaskStatus.SystemUnresponsive, count: 2 },
    ];
    expect(groupStatusesByUmbrellaStatus(tasks)).toStrictEqual({
      stats: [
        {
          count: 4,
          statuses: [taskStatusToCopy[TaskStatus.Succeeded]],
          color: "var(--via-color-green-500)",
          umbrellaStatus: TaskStatus.Succeeded,
          statusCounts: { [TaskStatus.Succeeded]: 4 },
        },
        {
          count: 6,
          statuses: [taskStatusToCopy[TaskStatus.TaskTimedOut]],
          color: "var(--via-color-red-400)",
          umbrellaStatus: TaskStatusUmbrella.Failed,
          statusCounts: { [TaskStatus.TaskTimedOut]: 6 },
        },
        {
          count: 7,
          statuses: [
            taskStatusToCopy[TaskStatus.SystemFailed],
            taskStatusToCopy[TaskStatus.SystemUnresponsive],
          ],
          color: "var(--via-color-purple-600)",
          umbrellaStatus: TaskStatusUmbrella.SystemFailure,
          statusCounts: {
            [TaskStatus.SystemFailed]: 5,
            [TaskStatus.SystemUnresponsive]: 2,
          },
        },
        {
          count: 3,
          statuses: [taskStatusToCopy[TaskStatus.SetupFailed]],
          color: "var(--via-color-blue-400)",
          umbrellaStatus: TaskStatus.SetupFailed,
          statusCounts: { [TaskStatus.SetupFailed]: 3 },
        },
        {
          count: 3,
          statuses: [taskStatusToCopy[TaskStatus.Started]],
          color: "var(--via-color-yellow-400)",
          umbrellaStatus: TaskStatusUmbrella.Running,
          statusCounts: { [TaskStatus.Started]: 3 },
        },
        {
          count: 2,
          statuses: [taskStatusToCopy[TaskStatus.Unscheduled]],
          color: "var(--via-color-neutral-500)",
          umbrellaStatus: TaskStatusUmbrella.Undispatched,
          statusCounts: { [TaskStatus.Unscheduled]: 2 },
        },
      ],
      max: 7,
      total: 25,
    });
  });
});
