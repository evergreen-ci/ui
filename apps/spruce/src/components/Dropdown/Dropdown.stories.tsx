import { userEvent, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import Dropdown from ".";

export default {
  component: Dropdown,
} satisfies CustomMeta<typeof Dropdown>;

export const Default: CustomStoryObj<typeof Dropdown> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId("dropdown-button"));
  },
  render: (args) => <Dropdown {...args}>Some Children</Dropdown>,
  args: {
    disabled: false,
  },
};

export const CustomButtonRender: CustomStoryObj<typeof Dropdown> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId("dropdown-button"));
  },
  render: (args) => (
    <Dropdown {...args} buttonRenderer={() => <b>Some Magic Button</b>}>
      Some Children
    </Dropdown>
  ),
  args: Default.args,
};

export const LongList: CustomStoryObj<typeof Dropdown> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId("dropdown-button"));
  },
  render: (args) => (
    <Dropdown {...args} buttonText="Many options">
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i}>Option {i + 1}</div>
      ))}
    </Dropdown>
  ),
  args: Default.args,
};
