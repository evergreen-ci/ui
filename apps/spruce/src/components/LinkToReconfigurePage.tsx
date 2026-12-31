import { usePatchAnalytics, useVersionAnalytics } from "analytics";
import { DisabledItemTooltip, DropdownItem } from "components/ButtonDropdown";
import { getPatchRoute } from "constants/routes";
import { DISABLED_PROJECT_MESSAGE } from "utils/disabledProject";

export const LinkToReconfigurePage: React.FC<{
  patchId: string;
  disabled?: boolean;
  hasVersion?: boolean;
  isProjectDisabled?: boolean;
}> = ({
  disabled = false,
  hasVersion = true,
  isProjectDisabled = false,
  patchId,
}) => {
  const { sendEvent } = (hasVersion ? useVersionAnalytics : usePatchAnalytics)(
    patchId,
  );

  const isDisabled = disabled || isProjectDisabled;

  return (
    <DropdownItem
      data-testid="reconfigure-link"
      href={getPatchRoute(patchId, { configure: true })}
      isDisabled={isDisabled}
      onAction={() => {
        if (!isDisabled) {
          sendEvent({ name: "Clicked patch reconfigure link" });
        }
      }}
    >
      <DisabledItemTooltip
        isDisabled={isDisabled}
        message={
          isProjectDisabled
            ? DISABLED_PROJECT_MESSAGE
            : "This is not a reconfigurable patch. Use the Schedule button instead to schedule tasks."
        }
      >
        Reconfigure tasks/variants
      </DisabledItemTooltip>
    </DropdownItem>
  );
};
