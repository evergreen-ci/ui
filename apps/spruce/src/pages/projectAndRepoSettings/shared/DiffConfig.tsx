import { InlineDefinition } from "@via-ds/components/inline-definition";
import { Tooltip } from "@via-ds/components/tooltip";
import { Text } from "@via-ds/components/typography";
import { CustomKeyValueRenderConfig } from "components/Settings/EventLog/EventDiffTable/utils/keyRenderer";
import { ProjectSettingsTabRoutes } from "constants/routes";

// Project variable values are intentionally not displayed in diffs — both
// in the Event Log and the pre-save confirmation modal — so that secrets
// are not leaked through the UI.
const renderVars = (val: string) => (
  <InlineDefinition>
    <Text>{val}</Text>
    <Tooltip>
      Evergreen does not display project variable values for security reasons.
    </Tooltip>
  </InlineDefinition>
);

const variablesConfig: CustomKeyValueRenderConfig = {
  "vars.vars": renderVars,
};

export const getDiffRenderConfig = (
  tab: ProjectSettingsTabRoutes,
): CustomKeyValueRenderConfig | undefined => {
  switch (tab) {
    case ProjectSettingsTabRoutes.Variables:
      return variablesConfig;
    default:
      return undefined;
  }
};

export { renderVars };
