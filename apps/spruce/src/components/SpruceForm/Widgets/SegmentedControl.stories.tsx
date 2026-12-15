import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { getFormSchema as getPeriodicBuildsForm } from "pages/projectAndRepoSettings/shared/tabs/PeriodicBuildsTab/getFormSchema";
import { IntervalSpecifier } from "pages/projectAndRepoSettings/shared/tabs/PeriodicBuildsTab/types";
import { ProjectType } from "pages/projectAndRepoSettings/shared/tabs/utils";
import { getFormSchema as getFiltersForm } from "pages/projectAndRepoSettings/shared/tabs/ViewsAndFiltersTab/getFormSchema";
import { SpruceForm, SpruceFormContainer } from "..";

export default {
  title: "Components/SpruceForm/Segmented control",
  component: SpruceForm,
} satisfies CustomMeta<typeof SpruceForm>;

export const PeriodicBuild: CustomStoryObj<typeof SpruceForm> = {
  render: () => {
    const { fields, schema, uiSchema } = getPeriodicBuildsForm(
      ProjectType.Project,
      "UTC",
    );
    const periodicBuilds = uiSchema?.periodicBuilds;

    return (
      <div style={{ maxWidth: 640 }}>
        <SpruceFormContainer title="Periodic Builds">
          <SpruceForm
            fields={fields}
            formData={{
              periodicBuildsOverride: true,
              periodicBuilds: [
                {
                  interval: {
                    specifier: IntervalSpecifier.Hours,
                    intervalHours: 24,
                  },
                  configFile: ".evergreen.yml",
                  alias: "nightly",
                },
              ],
            }}
            schema={schema}
            uiSchema={{
              ...uiSchema,
              periodicBuilds: {
                ...periodicBuilds,
                items: (itemData: unknown) => ({
                  ...periodicBuilds?.items?.(itemData),
                  nextRunTime: { "ui:widget": "hidden" },
                  timezone: { "ui:widget": "hidden" },
                }),
              },
            }}
          />
        </SpruceFormContainer>
      </div>
    );
  },
};

export const ParsleyFilters: CustomStoryObj<typeof SpruceForm> = {
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <SpruceFormContainer title="Views and Filters">
        <SpruceForm
          {...getFiltersForm(ProjectType.Project)}
          formData={{
            parsleyFilters: [
              {
                expression: "ERROR",
                description: "Error messages",
                caseSensitive: false,
                exactMatch: true,
              },
            ],
          }}
        />
      </SpruceFormContainer>
    </div>
  ),
};
