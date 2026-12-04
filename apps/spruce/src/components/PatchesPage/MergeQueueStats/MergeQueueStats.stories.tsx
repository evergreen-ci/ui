import WithToastContext from "@evg-ui/lib/test_utils/toast-decorator";
import {
  ApolloMock,
  CustomMeta,
  CustomStoryObj,
} from "@evg-ui/lib/test_utils/types";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import { MergeQueueStats } from ".";

export default {
  component: MergeQueueStats,
  decorators: [(Story: () => React.JSX.Element) => WithToastContext(Story)],
} satisfies CustomMeta<typeof MergeQueueStats>;

const lastDay = { succeeded: 12, failed: 3, invalidatedByUpstream: 2 };

const makeStatsMock = (
  days: number,
  stats: (typeof lastDay)[],
): ApolloMock<MergeQueueStatsQuery, MergeQueueStatsQueryVariables> => ({
  request: {
    query: MERGE_QUEUE_STATS,
    variables: { projectIdentifier: "evergreen", days },
  },
  result: {
    data: {
      project: {
        __typename: "Project",
        id: "evergreen",
        mergeQueueStats: stats.map((s) => ({
          __typename: "MergeQueueStats" as const,
          ...s,
        })),
      },
    },
  },
});

export const Default: CustomStoryObj<typeof MergeQueueStats> = {
  render: (args) => <MergeQueueStats {...args} />,
  args: {
    projectIdentifier: "evergreen",
  },
  parameters: {
    apolloClient: {
      mocks: [
        makeStatsMock(1, [lastDay]),
        makeStatsMock(7, [
          ...Array.from({ length: 6 }, () => ({
            succeeded: 4,
            failed: 0,
            invalidatedByUpstream: 0,
          })),
          lastDay,
        ]),
      ],
    },
  },
};
