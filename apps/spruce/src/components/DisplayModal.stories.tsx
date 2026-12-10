import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { DisplayModal } from "./DisplayModal";

const getItems = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <p key={i}>
      Error {i + 1}: buildvariant &quot;ubuntu2204&quot; references undefined
      task &quot;compile_{i}&quot;
    </p>
  ));

export default {
  component: DisplayModal,
} satisfies CustomMeta<typeof DisplayModal>;

export const Default: CustomStoryObj<typeof DisplayModal> = {
  render: () => (
    <DisplayModal
      isOpen
      onOpenChange={() => {}}
      subtitle="Subtitle"
      title="Display Modal"
    >
      {getItems(3)}
    </DisplayModal>
  ),
};

export const Scrollable: CustomStoryObj<typeof DisplayModal> = {
  render: () => (
    <DisplayModal isOpen onOpenChange={() => {}} title="100 errors">
      {getItems(100)}
    </DisplayModal>
  ),
};
