import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { siderCardWidth } from "components/styles/Layout";
import TagsMetadata from ".";

export default {
  component: TagsMetadata,
} satisfies CustomMeta<typeof TagsMetadata>;

export const Default: CustomStoryObj<typeof TagsMetadata> = {
  render: (args) => (
    <div style={{ width: siderCardWidth }}>
      <TagsMetadata {...args} />
    </div>
  ),
  args: {
    tags: ["tag1", "tag2", "tag3"],
    failureMetadataTags: ["failureTag1", "failureTag2"],
  },
};

export const NoTags: CustomStoryObj<typeof TagsMetadata> = {
  render: (args) => (
    <div style={{ width: siderCardWidth }}>
      <TagsMetadata {...args} />
    </div>
  ),
  args: {
    tags: [],
    failureMetadataTags: [],
  },
};

export const OnlyFailureMetadataTags: CustomStoryObj<typeof TagsMetadata> = {
  render: (args) => (
    <div style={{ width: siderCardWidth }}>
      <TagsMetadata {...args} />
    </div>
  ),
  args: {
    tags: [],
    failureMetadataTags: ["failureTag1", "failureTag2"],
  },
};

export const OnlyTags: CustomStoryObj<typeof TagsMetadata> = {
  render: (args) => (
    <div style={{ width: siderCardWidth }}>
      <TagsMetadata {...args} />
    </div>
  ),
  args: {
    tags: ["tag1", "tag2", "tag3"],
    failureMetadataTags: [],
  },
};
