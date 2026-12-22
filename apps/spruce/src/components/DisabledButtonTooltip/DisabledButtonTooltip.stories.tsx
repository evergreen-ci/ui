import { Button } from "@via-ds/components/button";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { DisabledButtonTooltip } from ".";

export default {
  component: DisabledButtonTooltip,
} satisfies CustomMeta<typeof DisabledButtonTooltip>;

export const Default: CustomStoryObj<typeof DisabledButtonTooltip> = {
  argTypes: {
    isDisabled: { control: "boolean" },
    reason: { control: "text" },
  },
  args: {
    isDisabled: true,
    reason: "This task is not restartable.",
  },
  play: async ({ args, canvasElement }) => {
    const wrapper = within(canvasElement).getByRole("generic", {
      description: args.reason,
    });
    // React Aria only opens tooltips on hover once it has seen the pointer move.
    await userEvent.hover(canvasElement);
    await userEvent.hover(wrapper);
    const tooltip = await within(document.body).findByRole("tooltip");
    await waitFor(() => expect(tooltip).toBeVisible());
  },
  render: (args) => (
    <DisabledButtonTooltip {...args}>
      <Button isDisabled={args.isDisabled} size="small">
        Restart
      </Button>
    </DisabledButtonTooltip>
  ),
};
