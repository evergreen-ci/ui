import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { FormSkeleton } from ".";

export default {
  component: FormSkeleton,
} satisfies CustomMeta<typeof FormSkeleton>;

export const Default: CustomStoryObj<typeof FormSkeleton> = {
  render: () => <FormSkeleton />,
};
