import { useRef, useState } from "react";
import { Button } from "@via-ds/components/button";
import { ButtonGroup } from "@via-ds/components/button-group";
import { Menu, MenuItem, MenuPopover, MenuRoot } from "@via-ds/components/menu";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import CaretDown from "@via-ds/icons/CaretDown";
import { VersionRestartDrawer } from "components/VersionRestartDrawer";
import { DISABLED_PROJECT_MESSAGE } from "utils/disabledProject";
import { useRestartFailedTasks } from "./useRestartFailedTasks";

interface RestartPatchProps {
  disabled?: boolean;
  isMergeQueuePatch: boolean;
  isProjectDisabled?: boolean;
  patchId: string;
  refetchQueries: string[];
}

export const RestartPatch: React.FC<RestartPatchProps> = ({
  disabled = false,
  isMergeQueuePatch,
  isProjectDisabled = false,
  patchId,
  refetchQueries,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  const { isRestarting, restartFailedTasks } = useRestartFailedTasks(
    patchId,
    refetchQueries,
  );

  const isDisabled = disabled || isProjectDisabled;
  let message = "This patch cannot be restarted.";
  if (isMergeQueuePatch) {
    message = "GitHub merge queue patches cannot be restarted.";
  } else if (isProjectDisabled) {
    message = DISABLED_PROJECT_MESSAGE;
  }

  return (
    <>
      <TooltipRoot align="end" isDisabled={!isDisabled} side="top">
        <TooltipTrigger>
          <ButtonGroup
            aria-label="Restart actions"
            isDisabled={isDisabled}
            onKeyDownCapture={(event) => {
              if (
                event.key === "Escape" &&
                event.target instanceof Node &&
                menuRef.current?.contains(event.target)
              ) {
                menuTriggerRef.current?.focus();
              }
            }}
            tabIndex={isDisabled ? 0 : undefined}
          >
            <Button
              data-testid="restart-version"
              onPress={() => setIsVisible(true)}
              size="small"
            >
              Restart
            </Button>
            <MenuRoot>
              <Button
                ref={menuTriggerRef}
                aria-label="More restart options"
                size="small"
              >
                <CaretDown aria-hidden="true" />
              </Button>
              <MenuPopover>
                <Menu ref={menuRef} aria-label="More restart options">
                  <MenuItem
                    id="restart-failed-tasks"
                    isDisabled={isRestarting}
                    onAction={() => {
                      menuTriggerRef.current?.focus();
                      return restartFailedTasks();
                    }}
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
      <VersionRestartDrawer
        onCancel={() => setIsVisible(false)}
        onOk={() => setIsVisible(false)}
        refetchQueries={refetchQueries}
        versionId={patchId}
        visible={isVisible}
      />
    </>
  );
};
