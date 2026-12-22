import { useState } from "react";
import { action } from "storybook/actions";
import { expect, userEvent, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import widgets from "components/SpruceForm/Widgets";
import { SpruceFormProps } from "./types";
import { SpruceForm, SpruceFormContainer } from ".";

export default {
  component: SpruceForm,
} satisfies CustomMeta<typeof SpruceForm>;

export const Example1: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={example1Def.formData}
      schema={example1Def.schema}
      title="Distro Projects"
      uiSchema={example1Def.uiSchema}
    />
  ),
};

export const Example2: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={example2Def.formData}
      schema={example2Def.schema}
      title="Admin Options"
      uiSchema={example2Def.uiSchema}
    />
  ),
};

export const Example3: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={example3Def.formData}
      schema={example3Def.schema}
      title="UI Options"
      uiSchema={example3Def.uiSchema}
    />
  ),
};

export const Example4: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={example4Def.formData}
      schema={example4Def.schema}
      title="UI Options"
      uiSchema={example4Def.uiSchema}
    />
  ),
};

export const ExpandableCards: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={expandableCardDef.formData}
      schema={expandableCardDef.schema}
      title="Subscriptions"
      uiSchema={expandableCardDef.uiSchema}
    />
  ),
};

export const DateTimePicker: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={dateTimeSchema.formData}
      schema={dateTimeSchema.schema}
      title="Periodic Builds"
      uiSchema={dateTimeSchema.uiSchema}
    />
  ),
};

export const TextareaWidgets: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={textareaDef.formData}
      schema={textareaDef.schema}
      title="Textarea widgets"
      uiSchema={textareaDef.uiSchema}
    />
  ),
};

export const TextWidgets: CustomStoryObj<typeof SpruceForm> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", {
      name: "Text with an error",
    });
    const label = canvas.getByText("Text with an error");
    const helpText = "Use the three-letter team code.";
    const description = canvas.getByText(helpText);

    await expect(field).toHaveAccessibleDescription(helpText);
    await expect(
      description.getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(label.getBoundingClientRect().bottom);
    await expect(
      description.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(field.getBoundingClientRect().top);

    await userEvent.type(field, "ABCD");
    await userEvent.tab();
    await expect(field).toBeInvalid();
    const errorText = "Value cannot exceed 3 characters.";
    const error = canvas.getByText(errorText);
    await expect(field).toHaveAccessibleDescription(
      expect.stringContaining(helpText),
    );
    await expect(field).toHaveAccessibleDescription(
      expect.stringContaining(errorText),
    );
    await expect(
      description.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(field.getBoundingClientRect().top);
    await expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      field.getBoundingClientRect().bottom,
    );
  },
  render: () => (
    <BaseForm
      data={textDef.formData}
      schema={textDef.schema}
      title="Text widgets"
      uiSchema={textDef.uiSchema}
    />
  ),
};

export const BooleanAndCopyableWidgets: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={booleanDef.formData}
      schema={booleanDef.schema}
      title="Boolean and copyable widgets"
      uiSchema={booleanDef.uiSchema}
    />
  ),
};

export const SelectWidgets: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <BaseForm
      data={selectDef.formData}
      schema={selectDef.schema}
      title="Select widgets"
      uiSchema={selectDef.uiSchema}
    />
  ),
};

// @ts-expect-error: FIXME. This comment was added by an automated script.
const BaseForm = ({ data, schema, title, uiSchema }) => {
  const [formState, setFormState] = useState(data);
  // @ts-expect-error: FIXME. This comment was added by an automated script.
  const onChange = (d) => {
    const { formData } = d;
    action("Change Form State")(formData);
    setFormState(formData);
  };
  return (
    <SpruceFormContainer title={title}>
      <SpruceForm
        formData={formState}
        onChange={onChange}
        schema={schema}
        uiSchema={uiSchema}
      />
    </SpruceFormContainer>
  );
};

const example1Def = {
  schema: {
    type: "object" as const,
    properties: {
      cloneMethod: {
        type: "string" as const,
        title: "Project Cloning Method",
        enum: ["legacy-ssh", "oath-token"],
      },
      expansions: {
        type: "array" as const,
        title: "Expansions",
        items: {
          type: "object" as const,
          properties: {
            key: {
              type: "string" as const,
            },
            value: {
              type: "string" as const,
            },
          },
        },
      },
      validProjects: {
        type: "string" as const,
        title: "Valid Projects",
        placeholder: "Sample input",
      },
    },
  },
  uiSchema: {
    validProjects: {
      "ui:widget": "textarea",
      "ui:options": {
        rows: 5,
        label: false,
      },
    },
    cloneMethod: {
      "ui:enumNames": ["Legacy SSH", "Oath Token"],
      "ui:options": {
        label: false,
      },
    },
    expansions: {
      items: {
        "ui:label": false,
      },
    },
  },
  formData: {
    cloneMethod: "legacy-ssh",
    expansions: [{ key: "Sample Input", value: "Sample Input" }],
  },
};

const example2Def = {
  schema: {
    type: "object" as const,
    properties: {
      distroIsCluster: {
        type: "boolean" as const,
        title:
          "Mark distro as a cluster (jobs are not run on this host, used for special purposes).",
      },
      disableShallowClone: {
        type: "boolean" as const,
        title: "Disable shallow clone for this distro.",
      },
      disableQueue: {
        type: "boolean" as const,
        title:
          "Disable queueing this distro. Tasks already in the task queue will be removed.",
      },
      decommissionHosts: {
        type: "boolean" as const,
        title: "Decommission hosts of this distro for this update",
      },
      reprovisionMethod: {
        title: "",
        type: "string" as const,
        enum: ["restartJasper", "reprovisionHosts"],
      },
    },
  },
  uiSchema: {
    reprovisionMethod: {
      "ui:enumNames": [
        "Restart Jasper service on running hosts of this distro for this update",
        "Reprovision running hosts of this distro for this update",
      ],
      "ui:widget": "radio",
      "ui:options": {
        label: false,
        bold: true,
      },
    },
    "ui:options": {
      label: false,
    },
  },
  formData: {
    distroIsCluster: false,
    disableShallowClone: false,
    disableQueue: false,
    decommissionHosts: true,
  },
};

const example3Def = {
  schema: {
    type: "object" as const,
    properties: {
      invisible: {
        type: "object" as const,
        title: "Invisible",
        description: "This field should be invisible",
        properties: {
          child: {
            type: "string" as const,
            title: "And so should its children",
          },
        },
      },
      visible: {
        title: "This is the only visible page element",
        type: "boolean" as const,
      },
    },
  },
  uiSchema: {
    invisible: {
      "ui:widget": "hidden",
    },
  },
  formData: {
    visible: true,
  },
};

const example4Def = {
  schema: {
    type: "object" as const,
    properties: {
      testText: {
        title: "This is the only visible page element",
        type: "array" as const,
        uniqueItems: true,
        default: [],
        items: {
          type: "string" as const,
          properties: {
            value: {
              type: "string" as const,
            },
          },
        },
      },
    },
  },
  uiSchema: {
    testText: {
      "ui:widget": widgets.ChipInputWidget,
    },
  },
  formData: {
    testText: ["text1", "text2", "text3"],
  },
};

const dateTimeSchema = {
  formData: {},
  schema: {
    type: "object" as const,
    properties: {
      nextRunTime: {
        type: "string" as const,
        title: "Next Run Time",
        default: new Date(
          "Tue Sep 16 2025 11:19:00 GMT-0400 (Eastern Daylight Time)",
        ).toString(),
      },
    },
  },
  uiSchema: {
    nextRunTime: {
      "ui:widget": "date-time",
    },
  },
};

const textareaDef: {
  formData: Record<string, unknown>;
  schema: SpruceFormProps["schema"];
  uiSchema: SpruceFormProps["uiSchema"];
} = {
  formData: { textarea: "First line\nSecond line" },
  schema: {
    type: "object",
    properties: {
      textarea: { type: "string", title: "Text area" },
      textareaRows: { type: "string", title: "Text area with 6 rows" },
    },
  },
  uiSchema: {
    textarea: {
      "ui:focusOnMount": true,
      "ui:widget": widgets.TextareaWidget,
    },
    textareaRows: { "ui:widget": widgets.TextareaWidget, "ui:rows": 6 },
  },
};

const textDef: {
  formData: Record<string, unknown>;
  schema: SpruceFormProps["schema"];
  uiSchema: SpruceFormProps["uiSchema"];
} = {
  formData: {
    textLong:
      "a-very-long-notification-target-email-address-that-has-no-break-opportunities@subdomain.example.mongodb.com",
  },
  schema: {
    type: "object",
    properties: {
      text: { type: "string", title: "Text" },
      textLong: { type: "string", title: "Text with a long unbroken value" },
      textInvalid: {
        type: "string",
        title: "Text with an error",
        maxLength: 3,
      },
      textWarning: { type: "string", title: "Text with warnings" },
      textReadonly: {
        type: "string",
        title: "Read-only text",
        default: "Fixed",
      },
    },
  },
  uiSchema: {
    text: { "ui:description": "Helper text", "ui:placeholder": "Placeholder" },
    textInvalid: { "ui:description": "Use the three-letter team code." },
    textWarning: { "ui:warnings": ["This value looks unusual"] },
    textReadonly: { "ui:readonly": true },
  },
};

const booleanDef: {
  formData: Record<string, unknown>;
  schema: SpruceFormProps["schema"];
  uiSchema: SpruceFormProps["uiSchema"];
} = {
  formData: {
    checkboxChecked: true,
    toggleOn: true,
    copyable: "mongodb+srv://cluster0.example.mongodb.net/evergreen",
  },
  schema: {
    type: "object",
    properties: {
      checkbox: { type: "boolean", title: "Checkbox with description" },
      checkboxChecked: { type: "boolean", title: "Bold checkbox with tooltip" },
      checkboxWarning: { type: "boolean", title: "Checkbox with warnings" },
      checkboxReadonly: { type: "boolean", title: "Read-only checkbox" },
      toggle: { type: "boolean", title: "Toggle" },
      toggleOn: { type: "boolean", title: "Toggle with description" },
      copyable: { type: "string", title: "Copyable" },
    },
  },
  uiSchema: {
    checkbox: { "ui:description": "Extra detail about this option" },
    checkboxChecked: {
      "ui:bold": true,
      "ui:customLabel": (
        <>
          Use the <strong>project-specific setup script</strong> defined at{" "}
          <code>/path/setup.sh</code> before starting the host
        </>
      ),
      "ui:tooltipDescription": "Tooltip text for the checkbox",
    },
    checkboxWarning: { "ui:warnings": ["Heads up about this option"] },
    checkboxReadonly: { "ui:readonly": true },
    toggle: { "ui:widget": widgets.ToggleWidget },
    toggleOn: {
      "ui:widget": widgets.ToggleWidget,
      "ui:description": "Extra detail about this setting",
    },
    copyable: {
      "ui:widget": widgets.CopyableWidget,
      "ui:description": "Copy this connection string",
    },
  },
};

const selectDef: {
  formData: Record<string, unknown>;
  schema: SpruceFormProps["schema"];
  uiSchema: SpruceFormProps["uiSchema"];
} = {
  formData: { select: "two", selectSmall: "one" },
  schema: {
    type: "object",
    properties: {
      select: {
        type: "string",
        title: "Select",
        oneOf: [
          { type: "string", title: "One", enum: ["one"] },
          { type: "string", title: "Two", enum: ["two"] },
          { type: "string", title: "Three (disabled)", enum: ["three"] },
        ],
      },
      selectSmall: {
        type: "string",
        title: "Select with xsmall size",
        oneOf: [
          { type: "string", title: "One", enum: ["one"] },
          { type: "string", title: "Two", enum: ["two"] },
        ],
      },
    },
  },
  uiSchema: {
    select: { "ui:enumDisabled": ["three"] },
    selectSmall: { "ui:sizeVariant": "xsmall" },
  },
};

const expandableCardDef = {
  formData: {
    subscriptions: [
      { event: "Any version finishes", target: "evergreen@mongodb.com" },
      { event: "Any task fails", target: "#evergreen-alerts" },
    ],
  },
  schema: {
    type: "object" as const,
    properties: {
      subscriptions: {
        type: "array" as const,
        title: "Subscriptions",
        items: {
          type: "object" as const,
          properties: {
            event: { type: "string" as const, title: "Event" },
            target: { type: "string" as const, title: "Target" },
          },
        },
      },
    },
  },
  uiSchema: {
    subscriptions: {
      "ui:addButtonText": "Add Subscription",
      "ui:useExpandableCard": true,
      items: { "ui:label": false, "ui:title": "Subscription" },
    },
  },
};
