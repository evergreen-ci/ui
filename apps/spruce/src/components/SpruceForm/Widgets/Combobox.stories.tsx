import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { SpruceForm, SpruceFormContainer } from "..";

export default {
  title: "Components/SpruceForm/Combobox",
  component: SpruceForm,
} satisfies CustomMeta<typeof SpruceForm>;

export const TaskSelection: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <div style={{ width: 640 }}>
      <SpruceFormContainer title="Patch task selection">
        <SpruceForm
          formData={{ tasks: ["compile", "unit tests"] }}
          schema={{
            type: "object",
            properties: {
              tasks: {
                type: "array",
                title: "Tasks",
                uniqueItems: true,
                items: {
                  type: "string",
                  enum: ["compile", "unit tests", "integration tests", "lint"],
                },
              },
            },
          }}
          uiSchema={{
            tasks: {
              "ui:widget": "ComboboxWidget",
              "ui:description": "Choose the tasks to run in this patch.",
            },
          }}
        />
      </SpruceFormContainer>
    </div>
  ),
};
