import { fn } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { SpruceForm } from "..";

const viewOptions = {
  "ui:widget": "SegmentedControlWidget",
};

export default {
  title: "Components/SpruceForm/Segmented control",
  component: SpruceForm,
  args: {
    onChange: fn(),
    schema: {
      type: "object",
      properties: {
        view: {
          type: "string",
          title: "View",
          enum: ["List", "Grid", "Table"],
          default: "List",
        },
      },
    },
    uiSchema: { view: viewOptions },
  },
} satisfies CustomMeta<typeof SpruceForm>;

export const Default: CustomStoryObj<typeof SpruceForm> = {};

export const DisabledOption: CustomStoryObj<typeof SpruceForm> = {
  args: {
    uiSchema: {
      view: { ...viewOptions, "ui:enumDisabled": ["Grid"] },
    },
  },
};

export const Disabled: CustomStoryObj<typeof SpruceForm> = {
  args: {
    uiSchema: {
      view: { ...viewOptions, "ui:disabled": true },
    },
  },
};
