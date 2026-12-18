import React, { useMemo, useRef, useState } from "react";
import {
  Button,
  Checkbox,
  Size,
  Text,
  TextStyle,
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
import pluralize from "pluralize";
import { CharKey } from "@evg-ui/lib/constants/keys";
import { useKeyboardShortcut } from "@evg-ui/lib/hooks/useKeyboardShortcut";
import TextInput from "components/TextInputWithValidation";
import { VariantTask } from "gql/generated/types";
import { validateRegexp } from "utils/validators";
import {
  AliasState,
  ChildPatchAliased,
  PatchTriggerAlias,
  VariantTasksState,
} from "../useConfigurePatch/types";
import DisabledVariantTasksList from "./DisabledVariantTasksList";
import styles from "./index.module.css";
import { CheckboxState } from "./types";
import {
  deduplicateTasks,
  getSelectAllCheckboxState,
  getVisibleAliases,
  getVisibleChildPatches,
  isTaskCheckboxActivated,
  isTaskCheckboxChecked,
  isTaskCheckboxIndeterminate,
} from "./utils";

interface Props {
  selectedBuildVariants: string[];
  selectedBuildVariantTasks: VariantTasksState;
  setSelectedBuildVariantTasks: (vt: VariantTasksState) => void;
  activatedVariants?: VariantTask[];
  activated: boolean;
  selectedAliases: AliasState;
  setSelectedAliases: (aliases: AliasState) => void;
  childPatches: ChildPatchAliased[];
  selectableAliases: PatchTriggerAlias[];
  totalSelectedTaskCount: number;
  aliasCount: number;
}

const ConfigureTasks: React.FC<Props> = ({
  activated,
  activatedVariants = [],
  aliasCount,
  childPatches,
  selectableAliases,
  selectedAliases,
  selectedBuildVariantTasks,
  selectedBuildVariants,
  setSelectedAliases,
  setSelectedBuildVariantTasks,
  totalSelectedTaskCount,
}) => {
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useKeyboardShortcut(
    {
      charKey: CharKey.ForwardSlash,
    },
    () => {
      searchRef.current?.focus();
    },
  );

  const childPatchCount = childPatches?.length || 0;
  const totalDownstreamTaskCount = aliasCount + childPatchCount;

  const totalSelectedBuildVariantCount = Object.values(
    selectedBuildVariantTasks,
  ).reduce(
    (count, tasks) =>
      count + (Object.values(tasks).some((isSelected) => isSelected) ? 1 : 0),
    0,
  );

  // Deduplicate tasks across selected build variants
  const visibleTasks = useMemo(() => {
    const tasks = selectedBuildVariants.map(
      (bv) => selectedBuildVariantTasks[bv] || {},
    );
    const previouslySelectedVariants = selectedBuildVariants.map(
      (bv) => activatedVariants.find((vt) => vt.name === bv) || undefined,
    );
    return deduplicateTasks(
      tasks,
      // @ts-expect-error: FIXME. This comment was added by an automated script.
      previouslySelectedVariants,
      new RegExp(search, "i"),
    );
  }, [
    selectedBuildVariantTasks,
    selectedBuildVariants,
    activatedVariants,
    search,
  ]);

  // Sort tasks alphabetically
  const sortedVisibleTasks = useMemo(
    () => Object.entries(visibleTasks).sort((a, b) => a[0].localeCompare(b[0])),
    [visibleTasks],
  );

  const currentAliases = getVisibleAliases(
    selectedAliases,
    selectedBuildVariants,
  );
  const currentAliasTasks = selectableAliases.filter(({ alias }) =>
    selectedBuildVariants.includes(alias),
  );
  // Show an alias's variants/tasks if it is the only menu item selected
  const shouldShowAliasTasks =
    currentAliasTasks.length === 1 && selectedBuildVariants.length === 1;

  const currentChildPatches = getVisibleChildPatches(
    childPatches,
    selectedBuildVariants,
  );
  // Show a child patch's variants/tasks if it is the only menu item selected
  const shouldShowChildPatchTasks =
    currentChildPatches.length === 1 && selectedBuildVariants.length === 1;

  // Only show name of alias or child patch (no variants/tasks) if other build variants are also selected
  const shouldShowChildPatchesAndAliases =
    (Object.entries(currentAliases).length > 0 ||
      currentChildPatches.length > 0) &&
    selectedBuildVariants.length > 1;

  const onClickCheckbox = (taskName: string) => (isSelected: boolean) => {
    const selectedBuildVariantsCopy = { ...selectedBuildVariantTasks };
    const selectedAliasesCopy = { ...selectedAliases };
    selectedBuildVariants.forEach((v) => {
      if (selectedBuildVariantsCopy?.[v]?.[taskName] !== undefined) {
        selectedBuildVariantsCopy[v][taskName] = isSelected;
      } else if (selectedAliasesCopy?.[v] !== undefined) {
        selectedAliasesCopy[v] = isSelected;
      }
    });
    setSelectedBuildVariantTasks(selectedBuildVariantsCopy);
    setSelectedAliases(selectedAliasesCopy);
  };

  const onClickSelectAll = (isSelected: boolean) => {
    const selectedBuildVariantsCopy = { ...selectedBuildVariantTasks };
    const selectedAliasesCopy = { ...selectedAliases };
    const searchAsRegex = new RegExp(search, "i");
    selectedBuildVariants.forEach((v) => {
      if (selectedBuildVariantsCopy?.[v] !== undefined) {
        Object.keys(selectedBuildVariantsCopy[v]).forEach((task) => {
          if (searchAsRegex && !searchAsRegex.test(task)) return;
          selectedBuildVariantsCopy[v][task] = isSelected;
        });
      } else if (selectedAliasesCopy?.[v] !== undefined) {
        selectedAliasesCopy[v] = isSelected;
      }
    });
    setSelectedBuildVariantTasks(selectedBuildVariantsCopy);
    setSelectedAliases(selectedAliasesCopy);
  };

  const selectAllCheckboxState = getSelectAllCheckboxState(
    visibleTasks,
    currentAliases,
    shouldShowChildPatchTasks,
  );

  const variantHasActivatedTasks = sortedVisibleTasks.some((t) =>
    isTaskCheckboxActivated(t[1]),
  );

  const taskDisclaimerCopy = `${totalSelectedTaskCount} ${pluralize(
    "task",
    totalSelectedTaskCount,
  )} across ${totalSelectedBuildVariantCount} build ${pluralize(
    "variant",
    totalSelectedBuildVariantCount,
  )}, ${totalDownstreamTaskCount} trigger ${pluralize("alias", aliasCount)}`;

  const selectAllCheckboxCopy = getSelectAllCheckboxCopy(
    selectedBuildVariants.length,
    sortedVisibleTasks.length,
    search.length > 0,
  );
  return (
    <div className={styles.tabContent}>
      <div className={styles.actions}>
        <TextInput
          ref={searchRef}
          aria-label="Search tasks"
          className={styles.taskFilter}
          data-testid="task-filter-input"
          onChange={(v) => setSearch(v)}
          placeholder="Search tasks regex"
          validator={validateRegexp}
        />
        <div className={styles.selectAll}>
          <Checkbox
            data-testid="select-all-checkbox"
            isDisabled={
              (activated && Object.entries(currentAliases).length > 0) ||
              shouldShowChildPatchTasks
            }
            isIndeterminate={
              selectAllCheckboxState === CheckboxState.Indeterminate
            }
            isSelected={selectAllCheckboxState === CheckboxState.Checked}
            onChange={onClickSelectAll}
          >
            {selectAllCheckboxCopy}
          </Checkbox>
          {shouldShowChildPatchTasks && (
            <SelectionTooltip label="Why CLI aliases cannot be edited">
              Aliases specified via CLI cannot be edited.
            </SelectionTooltip>
          )}
          {variantHasActivatedTasks && (
            <SelectionTooltip label="Why activated tasks cannot be disabled">
              Some Tasks in {pluralize("this", selectedBuildVariants.length)}{" "}
              {pluralize("variant", selectedBuildVariants.length)} have already
              been activated. To disable them visit the patch page.
            </SelectionTooltip>
          )}
        </div>
      </div>

      <Text
        className={styles.disclaimer}
        data-testid="selected-task-disclaimer"
        textStyle={TextStyle.disclaimer}
      >
        {taskDisclaimerCopy}
      </Text>

      {/* Tasks */}
      <div className={styles.taskGrid} data-testid="configurePatch-tasks">
        {sortedVisibleTasks.map(([name, state]) => (
          <Checkbox
            key={name}
            data-testid="task-checkbox"
            isIndeterminate={isTaskCheckboxIndeterminate(state)}
            isSelected={isTaskCheckboxChecked(state)}
            onChange={onClickCheckbox(name)}
          >
            {name}
          </Checkbox>
        ))}
      </div>

      {shouldShowChildPatchesAndAliases && (
        <>
          <Text>Downstream Tasks</Text>
          <div className={styles.taskGrid}>
            {Object.entries(currentAliases).map(([name, status]) => (
              <Checkbox
                key={name}
                data-testid="alias-checkbox"
                isDisabled={activated}
                isIndeterminate={status === CheckboxState.Indeterminate}
                isSelected={status === CheckboxState.Checked}
                onChange={onClickCheckbox(name)}
              >
                {name}
              </Checkbox>
            ))}
            {/* Represent child patches invoked from CLI as read-only */}
            {currentChildPatches.map(({ alias }) => (
              <Checkbox
                key={alias}
                data-testid="child-patch-checkbox"
                isDisabled
                isSelected
              >
                <span className={styles.readOnlyTaskName}>{alias}</span>
              </Checkbox>
            ))}
          </div>
        </>
      )}
      {shouldShowChildPatchTasks && (
        <DisabledVariantTasksList
          data-testid="child-patch-task-checkbox"
          status={CheckboxState.Checked}
          variantTasks={currentChildPatches[0].variantsTasks}
        />
      )}
      {shouldShowAliasTasks && (
        <DisabledVariantTasksList
          data-testid="alias-task-checkbox"
          status={currentAliases[currentAliasTasks[0].alias]}
          variantTasks={currentAliasTasks[0].variantsTasks}
        />
      )}
    </div>
  );
};

const getSelectAllCheckboxCopy = (
  selectedBuildVariantsCount: number,
  sortedVisibleTaskCount: number,
  hasFilter: boolean,
) => {
  if (hasFilter) {
    return "Select all tasks in view";
  }

  return sortedVisibleTaskCount === 0
    ? `Add ${pluralize("alias", selectedBuildVariantsCount)} to patch`
    : `Select all tasks in ${pluralize(
        "this",
        selectedBuildVariantsCount,
      )} ${pluralize("variant", selectedBuildVariantsCount)}`;
};

const SelectionTooltip: React.FC<
  React.PropsWithChildren<{ label: string }>
> = ({ children, label }) => (
  <TooltipRoot>
    <TooltipTrigger>
      <Button aria-label={label} size={Size.Small} variant="tertiary">
        <InfoWithCircle />
      </Button>
    </TooltipTrigger>
    <Tooltip>{children}</Tooltip>
  </TooltipRoot>
);

export default ConfigureTasks;
