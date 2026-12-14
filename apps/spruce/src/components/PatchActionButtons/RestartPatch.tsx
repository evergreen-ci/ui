import { useState } from "react";
import {
  Button,
  ButtonGroup,
  Menu,
  MenuItem,
  MenuPopover,
  MenuRoot,
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components";
import CaretDown from "@via-ds/icons/CaretDown";
import { VersionRestartModal } from "components/VersionRestartModal";
import { useRestartFailedTasks } from "./useRestartFailedTasks";

interface RestartPatchProps {
  disabled?: boolean;
  isMergeQueuePatch: boolean;
  patchId: string;
  refetchQueries: string[];
}

export const RestartPatch: React.FC<RestartPatchProps> = ({
  disabled = false,
  isMergeQueuePatch,
  patchId,
  refetchQueries,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const { isRestarting, restartFailedTasks } = useRestartFailedTasks(
    patchId,
    refetchQueries,
  );

  const message = isMergeQueuePatch
    ? "GitHub merge queue patches cannot be restarted."
    : "This patch cannot be restarted.";

  return (
    <>
      <TooltipRoot align="end" isDisabled={!disabled} side="top">
        <TooltipTrigger>
          <ButtonGroup
            aria-label="Restart actions"
            isDisabled={disabled}
            tabIndex={disabled ? 0 : undefined}
          >
            <Button
              data-testid="restart-version"
              onPress={() => setIsVisible(true)}
              size="small"
            >
              Restart
            </Button>
            <MenuRoot>
              <Button aria-label="More restart options" size="small">
                <CaretDown aria-hidden="true" />
              </Button>
              <MenuPopover>
                <Menu aria-label="More restart options">
                  <MenuItem
                    id="restart-failed-tasks"
                    isDisabled={isRestarting}
                    onAction={restartFailedTasks}
                  >
                    Restart failed tasks
                  </MenuItem>
                </Menu>
              </MenuPopover>
            </MenuRoot>
          </ButtonGroup>
        </TooltipTrigger>
        <Tooltip>{message}</Tooltip>
      </TooltipRoot>
      <VersionRestartModal
        onCancel={() => setIsVisible(false)}
        onOk={() => setIsVisible(false)}
        refetchQueries={refetchQueries}
        versionId={patchId}
        visible={isVisible}
      />
    </>
  );
};
