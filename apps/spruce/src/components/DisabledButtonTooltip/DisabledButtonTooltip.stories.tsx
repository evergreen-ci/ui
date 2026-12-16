import { Button } from "@via-ds/components/button";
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
  render: (args) => (
    <DisabledButtonTooltip {...args}>
      <Button isDisabled={args.isDisabled} size="small">
        Restart
      </Button>
    </DisabledButtonTooltip>
  ),
};
