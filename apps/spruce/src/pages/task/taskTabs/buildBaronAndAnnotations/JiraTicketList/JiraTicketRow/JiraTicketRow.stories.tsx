import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { getSpruceConfigMock } from "gql/mocks/getSpruceConfig";
import JiraTicketRow from ".";

export default {
  component: JiraTicketRow,
  parameters: {
    apolloClient: { mocks: [getSpruceConfigMock] },
  },
} satisfies CustomMeta<typeof JiraTicketRow>;

export const Default: CustomStoryObj<typeof JiraTicketRow> = {
  render: (args) => <JiraTicketRow {...args} />,
  argTypes: {},
  args: {
    jiraKey: "DEVPROD-123",
    fields: {
      summary: "Create the JiraTicketRow component",
      status: {
        name: "Closed",
        id: "id",
      },
      created: "2020-01-02",
      updated: "2023-11-21",
      assigneeDisplayName: "mohamed.khelif",
    },
  },
};
