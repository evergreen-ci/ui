import { Content } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { DisplayModal } from "./DisplayModal";

const getItems = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <Text key={i}>
      Error {i + 1}: buildvariant &quot;ubuntu2204&quot; references undefined
      task &quot;compile_{i}&quot;
    </Text>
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
      <Content>{getItems(3)}</Content>
    </DisplayModal>
  ),
};

export const Scrollable: CustomStoryObj<typeof DisplayModal> = {
  render: () => (
    <DisplayModal isOpen onOpenChange={() => {}} title="100 errors">
      <Content isScrollable>{getItems(100)}</Content>
    </DisplayModal>
  ),
};
