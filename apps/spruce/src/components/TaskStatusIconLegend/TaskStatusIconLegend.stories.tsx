import { userEvent } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { LegendContent, TaskStatusIconLegend } from ".";

export default {
  component: TaskStatusIconLegend,
} satisfies CustomMeta<typeof TaskStatusIconLegend>;

export const LegendWithButton: CustomStoryObj<typeof TaskStatusIconLegend> = {
  render: () => <TaskStatusIconLegend />,
};

export const LegendOpen: CustomStoryObj<typeof TaskStatusIconLegend> = {
  render: () => <TaskStatusIconLegend />,
  parameters: { layout: "centered" },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector<HTMLElement>(
      'button[aria-label="Task status icon legend"]',
    );
    if (trigger) {
      await userEvent.click(trigger);
    }
  },
};

export const LegendOnly: CustomStoryObj<typeof LegendContent> = {
  render: () => <LegendContent />,
};
