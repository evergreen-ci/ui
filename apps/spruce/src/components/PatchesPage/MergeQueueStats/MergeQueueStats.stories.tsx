import WithToastContext from "@evg-ui/lib/test_utils/toast-decorator";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { lastDayMock, projectIdentifier, trendMock } from "./testData";
import { MergeQueueStats } from ".";

export default {
  component: MergeQueueStats,
  decorators: [(Story: () => React.JSX.Element) => WithToastContext(Story)],
} satisfies CustomMeta<typeof MergeQueueStats>;

export const Default: CustomStoryObj<typeof MergeQueueStats> = {
  render: (args) => <MergeQueueStats {...args} />,
  args: {
    projectIdentifier,
  },
  parameters: {
    apolloClient: {
      mocks: [lastDayMock, trendMock],
    },
  },
};
