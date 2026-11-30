import { Align, Justify, Tooltip } from "@leafygreen-ui/tooltip";
import { Link } from "react-router-dom";
import { usePatchAnalytics, useVersionAnalytics } from "analytics";
import { DropdownItem } from "components/LegacyButtonDropdown";
import { getPatchRoute } from "constants/routes";

export const LinkToReconfigurePage: React.FC<{
  patchId: string;
  disabled?: boolean;
  hasVersion?: boolean;
}> = ({ disabled, hasVersion = true, patchId }) => {
  const { sendEvent } = (hasVersion ? useVersionAnalytics : usePatchAnalytics)(
    patchId,
  );

  return (
    <Tooltip
      align={Align.Left}
      enabled={disabled}
      justify={Justify.End}
      trigger={
        <span>
          <DropdownItem
            as={Link}
            data-testid="reconfigure-link"
            disabled={disabled}
            onClick={() => {
              if (!disabled) {
                sendEvent({ name: "Clicked patch reconfigure link" });
              }
            }}
            to={getPatchRoute(patchId, { configure: true })}
          >
            Reconfigure tasks/variants
          </DropdownItem>
        </span>
      }
      triggerEvent="hover"
    >
      {disabled
        ? "This is not a reconfigurable patch. Use the Schedule button instead to schedule tasks."
        : ""}
    </Tooltip>
  );
};
