import WithToastContext from "@evg-ui/lib/test_utils/toast-decorator";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { UNSCHEDULED_TASKS } from "gql/queries";
import { ScheduleTasksDrawer } from ".";

const versionId = "version";
const buildVariants = [
  ["ubuntu2204", "Ubuntu 22.04"],
  ["windows", "Windows"],
  ["macos", "macOS"],
  ["debian", "Debian"],
  ["rhel", "RHEL"],
];

const tasks = buildVariants.flatMap(([buildVariant, buildVariantDisplayName]) =>
  Array.from({ length: 12 }, (_, i) => ({
    __typename: "Task" as const,
    id: `${buildVariant}_${i}`,
    buildVariant,
    buildVariantDisplayName,
    displayName: `task_${i}`,
    execution: 0,
  })),
);

export default {
  component: ScheduleTasksDrawer,
  decorators: [(Story: () => React.JSX.Element) => WithToastContext(Story)],
  parameters: {
    apolloClient: {
      mocks: [
        {
          request: { query: UNSCHEDULED_TASKS, variables: { versionId } },
          result: {
            data: {
              version: {
                __typename: "Version",
                id: versionId,
                generatedTaskCounts: [],
                tasks: { __typename: "VersionTasks", data: tasks },
              },
            },
          },
        },
      ],
    },
  },
} satisfies CustomMeta<typeof ScheduleTasksDrawer>;

export const Default: CustomStoryObj<typeof ScheduleTasksDrawer> = {
  render: () => (
    <ScheduleTasksDrawer open setOpen={() => {}} versionId={versionId} />
  ),
};
