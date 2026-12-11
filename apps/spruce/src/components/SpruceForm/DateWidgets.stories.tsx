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
  title: "Components/SpruceForm/Date Widgets",
} satisfies CustomMeta<typeof SpruceForm>;

const dateSchema: SpruceFormProps<{ date: string }>["schema"] = {
  type: "object",
  properties: { date: { type: "string", title: "Scheduled Date" } },
};

export const DateWidget: CustomStoryObj<typeof SpruceForm> = {
  render: () => {
    const [formData, setFormData] = useState({
      date: "Fri, 18 Dec 2026 00:00:00 GMT",
    });
    return (
      <SpruceForm
        formData={formData}
        onChange={({ formData: next }) => setFormData(next)}
        schema={dateSchema}
        uiSchema={{
          date: {
            "ui:widget": widgets.DateWidget,
            "ui:description": "Choose when the task should run.",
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
