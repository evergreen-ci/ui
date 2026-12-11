import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { SpruceForm, SpruceFormContainer } from "..";

export default {
  title: "Components/SpruceForm/Segmented control",
  component: SpruceForm,
} satisfies CustomMeta<typeof SpruceForm>;

export const PeriodicBuild: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <div style={{ width: 640 }}>
      <SpruceFormContainer title="Periodic build definition">
        <SpruceForm
          formData={{ scheduleType: "daily", time: "09:00", alias: "nightly" }}
          schema={{
            type: "object",
            properties: {
              alias: { type: "string", title: "Alias" },
              scheduleType: {
                type: "string",
                title: "Schedule type",
                oneOf: [
                  { const: "daily", title: "Daily" },
                  { const: "weekly", title: "Weekly" },
                  { const: "cron", title: "Cron" },
                ],
              },
              time: { type: "string", title: "Time (UTC)" },
            },
          }}
          uiSchema={{ scheduleType: { "ui:widget": "SegmentedControlWidget" } }}
        />
      </SpruceFormContainer>
    </div>
  ),
};
