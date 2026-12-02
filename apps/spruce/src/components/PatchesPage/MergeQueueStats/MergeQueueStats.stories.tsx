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
      mergeQueueStats: {
        __typename: "MergeQueueStats",
        failed: 3,
        invalidatedByUpstream: 2,
        succeeded: 12,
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
