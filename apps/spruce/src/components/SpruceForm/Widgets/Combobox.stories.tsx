import { expect, userEvent, waitFor, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { SpruceForm, SpruceFormContainer } from "..";

export default {
  title: "Components/SpruceForm/Combobox",
  component: SpruceForm,
} satisfies CustomMeta<typeof SpruceForm>;

export const MultipleSelection: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <SpruceFormContainer title="Multiple selection">
        <SpruceForm
          formData={{ languages: ["Go", "Python"] }}
          schema={{
            type: "object",
            properties: {
              languages: {
                type: "array",
                title: "Languages",
                uniqueItems: true,
                items: {
                  type: "string",
                  enum: ["Go", "JavaScript", "Python", "Rust"],
                },
              },
            },
          }}
          uiSchema={{
            languages: {
              "ui:widget": "ComboboxWidget",
              "ui:description": "Choose one or more languages.",
            },
          }}
        />
      </SpruceFormContainer>
    </div>
  ),
};

export const OpenMenu: CustomStoryObj<typeof SpruceForm> = {
  ...MultipleSelection,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /show suggestions/i }),
    );

    const popover = await canvas.findByTestId("via-popover");
    await waitFor(async () => {
      const menu = within(popover).getByRole("listbox", { hidden: true });
      await expect(
        within(menu).getByRole("option", {
          name: "Go",
          selected: true,
          hidden: true,
        }),
      ).toBeVisible();
      await expect(
        within(menu).getByRole("option", {
          name: "Rust",
          selected: false,
          hidden: true,
        }),
      ).toBeVisible();
    });
  },
};
