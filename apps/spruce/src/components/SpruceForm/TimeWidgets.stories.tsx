import { useState } from "react";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import {
  initialFormState,
  restartTasksForm,
} from "pages/adminSettings/tabs/RestartTasksTab/formSchema";
import { SpruceFormProps } from "./types";
import widgets from "./Widgets";
import { SpruceForm, SpruceFormContainer } from ".";

export default {
  component: SpruceForm,
  title: "Components/SpruceForm/Time Widgets",
} satisfies CustomMeta<typeof SpruceForm>;

const scheduleSchema: SpruceFormProps<{
  nextRun: string;
  days: boolean[];
}>["schema"] = {
  type: "object",
  properties: {
    nextRun: { type: "string", title: "Next Run Time" },
    days: { type: "array", title: "Enabled Days", items: { type: "boolean" } },
  },
};

export const Schedule: CustomStoryObj<typeof SpruceForm> = {
  render: () => {
    const [formData, setFormData] = useState({
      nextRun: "2026-12-18T15:30:00Z",
      days: [false, true, true, true, true, true, false],
    });
    return (
      <SpruceForm
        formData={formData}
        onChange={({ formData: next }) => setFormData(next)}
        schema={scheduleSchema}
        uiSchema={{
          nextRun: {
            "ui:widget": widgets.DateTimeWidget,
            "ui:description": "The next scheduled build.",
          },
          days: {
            "ui:widget": widgets.DayPickerWidget,
            "ui:description": "Run on these days.",
          },
        }}
      />
    );
  },
};

export const RestartTasks: CustomStoryObj<typeof SpruceForm> = {
  render: () => {
    const [formData, setFormData] = useState({
      ...initialFormState,
      start: {
        ...initialFormState.start,
        startDate: "Thu, 10 Dec 2026 00:00:00 GMT",
      },
      end: {
        ...initialFormState.end,
        endDate: "Fri, 11 Dec 2026 00:00:00 GMT",
      },
    });
    return (
      <SpruceFormContainer title="Restart Tasks">
        <SpruceForm
          formData={formData}
          onChange={({ formData: next }) => setFormData(next)}
          {...restartTasksForm}
        />
      </SpruceFormContainer>
    );
  },
};
