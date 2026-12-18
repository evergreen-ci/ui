import { Dispatch, SetStateAction } from "react";
import { Button } from "@via-ds/components/button";
import { Menu, MenuItem, MenuPopover, MenuRoot } from "@via-ds/components/menu";
import { TaskTimingConfig } from "./state";

interface Props {
  configState: TaskTimingConfig;
  setConfigState: Dispatch<SetStateAction<TaskTimingConfig>>;
}

const configFields: (keyof TaskTimingConfig)[] = [
  "onlySuccessful",
  "onlyCommits",
];

export const TaskTimingConfigMenu: React.FC<Props> = ({
  configState,
  setConfigState,
}) => (
  <MenuRoot>
    <Button size="small">Config</Button>
    <MenuPopover>
      <Menu
        aria-label="Task timing config"
        onSelectionChange={(keys) =>
          setConfigState({
            onlyCommits: keys === "all" || keys.has("onlyCommits"),
            onlySuccessful: keys === "all" || keys.has("onlySuccessful"),
          })
        }
        selectedKeys={configFields.filter((field) => configState[field])}
        selectionMode="multiple"
      >
        <MenuItem id="onlySuccessful">Only include successful runs</MenuItem>
        <MenuItem id="onlyCommits">Only include waterfall commits</MenuItem>
      </Menu>
    </MenuPopover>
  </MenuRoot>
);
