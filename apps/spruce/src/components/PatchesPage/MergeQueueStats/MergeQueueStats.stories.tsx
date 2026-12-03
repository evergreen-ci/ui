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

const statsMock: ApolloMock<
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables
> = {
  request: {
    query: MERGE_QUEUE_STATS,
    variables: { projectIdentifier: "evergreen" },
  },
  result: {
    data: {
      project: {
        __typename: "Project",
        id: "evergreen",
        mergeQueueStats: {
          __typename: "MergeQueueStats",
          computedAt: new Date("2026-12-03T10:00:00Z"),
          failed: 3,
          invalidatedByUpstream: 2,
          succeeded: 12,
        },
      },
    },
  },
};

export const Default: CustomStoryObj<typeof MergeQueueStats> = {
  render: (args) => <MergeQueueStats {...args} />,
  args: {
    projectIdentifier: "evergreen",
  },
  parameters: {
    apolloClient: {
      mocks: [statsMock],
    },
  },
};
