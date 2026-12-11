import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { SwitchWithLabel } from ".";

export default {
  component: SwitchWithLabel,
} satisfies CustomMeta<typeof SwitchWithLabel>;

export const Default: CustomStoryObj<typeof SwitchWithLabel> = {
  args: {
    checked: false,
    description: "This is a toggle description.",
    disabled: false,
    id: "my-id",
    label: "My toggle",
    onChange: () => {},
  },
};
