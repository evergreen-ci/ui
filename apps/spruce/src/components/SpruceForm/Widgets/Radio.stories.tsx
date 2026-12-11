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
