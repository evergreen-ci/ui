import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { getExpirationDetailsSchema } from "components/Spawn/getFormSchema";
import { SpruceForm, SpruceFormContainer } from "..";

export default {
  title: "Components/SpruceForm/Choice widgets",
  component: SpruceForm,
} satisfies CustomMeta<typeof SpruceForm>;

export const HostPreferences: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <div style={{ width: 640 }}>
      <SpruceFormContainer title="Spawn host preferences">
        <SpruceForm
          formData={{ lifetime: false, authentication: "ssh" }}
          schema={{
            type: "object",
            properties: {
              lifetime: {
                type: "boolean",
                title: "Host lifetime",
                oneOf: [
                  { const: false, title: "Temporary" },
                  { const: true, title: "Persistent" },
                ],
              },
              authentication: {
                type: "string",
                title: "Authentication method",
                oneOf: [
                  {
                    const: "ssh",
                    title: "SSH key",
                    description: "Connect using your uploaded public key",
                  },
                  {
                    const: "password",
                    title: "Password",
                    description: "Connect using a generated password",
                  },
                ],
              },
            },
          }}
          uiSchema={{
            lifetime: {
              "ui:widget": "RadioBoxWidget",
              "ui:description": "Temporary hosts expire after seven days.",
            },
            authentication: { "ui:widget": "RadioWidget" },
          }}
        />
      </SpruceFormContainer>
    </div>
  ),
};

const repoDefaultOptions = (repoDefault: string) => [
  { const: "enabled", title: "Enabled" },
  { const: "disabled", title: "Disabled" },
  { const: "repo", title: `Default to repo (${repoDefault})` },
];

export const ProjectSettingsRadioBoxes: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <div style={{ width: 800 }}>
      <SpruceFormContainer title="Stepback Settings">
        <SpruceForm
          formData={{
            stepback: "enabled",
            stepbackBisect: "enabled",
            pushTriggers: "disabled",
            oldTaskOnSuccess: "repo",
          }}
          schema={{
            type: "object",
            properties: {
              stepback: {
                type: "string",
                title: "Stepback",
                oneOf: repoDefaultOptions("enabled"),
              },
              stepbackBisect: {
                type: "string",
                title: "Stepback Bisection",
                oneOf: repoDefaultOptions("disabled"),
              },
              pushTriggers: {
                type: "string",
                title: "Stepback Push Triggers",
                oneOf: repoDefaultOptions("disabled"),
              },
              oldTaskOnSuccess: {
                type: "string",
                title: "Old Task on Success",
                oneOf: [
                  { const: "unschedule", title: "Unschedule" },
                  { const: "keep", title: "Don't Unschedule" },
                  {
                    const: "repo",
                    title: "Default to repo (don't unschedule)",
                  },
                ],
              },
            },
          }}
          uiSchema={{
            stepback: {
              "ui:widget": "RadioBoxWidget",
              "ui:description":
                "Disabling this setting will override all enabled stepback settings for the project. Disabling stepback won't cancel any active stepback tasks, but it will prevent any future ones.",
            },
            stepbackBisect: {
              "ui:widget": "RadioBoxWidget",
              "ui:description":
                "Bisection will cause your stepback to activate the midway task between the last failing task and last passing task.",
            },
            pushTriggers: {
              "ui:widget": "RadioBoxWidget",
              "ui:description":
                "When enabled, stepback includes versions created from mainline commits and push level triggers (i.e. module commits). Versions created from task and build level triggers are still skipped.",
            },
            oldTaskOnSuccess: {
              "ui:widget": "RadioBoxWidget",
              "ui:description":
                "When unscheduled, tasks from previous revisions will be unscheduled when the equivalent task in a newer commit finishes successfully.",
            },
          }}
        />
      </SpruceFormContainer>
    </div>
  ),
};

export const ExpirationDetails: CustomStoryObj<typeof SpruceForm> = {
  render: () => {
    const { schema, uiSchema } = getExpirationDetailsSchema({
      disableExpirationCheckbox: false,
      isEditModal: false,
      timeZone: "America/New_York",
    });
    return (
      <div style={{ width: 380 }}>
        <SpruceForm
          schema={{
            title: schema.title,
            type: schema.type,
            properties: schema.properties,
          }}
          uiSchema={uiSchema}
        />
      </div>
    );
  },
};
