import { useMemo } from "react";
import { Button } from "@via-ds/components/button";
import { Combobox, ComboboxItem } from "@via-ds/components/combobox";
import { Body, Disclaimer } from "@via-ds/components/typography";
import pluralize from "pluralize";
import { taskStatusToCopy } from "@evg-ui/lib/constants/task";
import { useQueryParam, useQueryParams } from "@evg-ui/lib/hooks";
import { useVersionAnalytics } from "analytics";
import TextInputWithValidation from "components/TextInputWithValidation";
import { TestAnalysisQueryParams } from "types/task";
import { validateRegexp } from "utils/validators";
import { TaskBuildVariantField } from "../types";
import styles from "./index.module.css";
import { getAllBuildVariants, getAllTaskStatuses } from "./utils";

interface FilterGroupProps {
  versionId: string;
  hasResults: boolean;
  totalTestCount: number;
  totalFilteredTestCount: number;
  groupedTestsMap: Map<string, TaskBuildVariantField[]>;
}
const FilterGroup: React.FC<FilterGroupProps> = ({
  groupedTestsMap,
  hasResults,
  totalFilteredTestCount,
  totalTestCount,
  versionId,
}) => {
  const [selectedTaskStatuses, setSelectedTaskStatuses] = useQueryParam<
    string[]
  >(TestAnalysisQueryParams.Statuses, []);

  const [selectedBuildVariants, setSelectedBuildVariants] = useQueryParam<
    string[]
  >(TestAnalysisQueryParams.Variants, []);

  const [testName, setTestName] = useQueryParam<string | undefined>(
    TestAnalysisQueryParams.TestName,
    "",
  );
  const [, setQueryParams] = useQueryParams();
  const { sendEvent } = useVersionAnalytics(versionId);

  const buildVariants = useMemo(
    () => getAllBuildVariants(groupedTestsMap),
    [groupedTestsMap],
  );
  const taskStatuses = useMemo(
    () => getAllTaskStatuses(groupedTestsMap),
    [groupedTestsMap],
  );

  const hasFiltersApplied =
    selectedTaskStatuses.length > 0 ||
    selectedBuildVariants.length > 0 ||
    (testName || "").length > 0;

  return (
    <>
      <div className={styles.filters}>
        <TextInputWithValidation
          id="test-failure-search-input"
          isDisabled={!hasResults}
          label="Search Test Failures"
          onSubmit={(value) => {
            setTestName(value || undefined);
            sendEvent({
              name: "Filtered test analysis tab",
              "filter.by": "test name",
            });
          }}
          placeholder="Search failed tests (regex)"
          validator={validateRegexp}
          value={testName}
        />
        <Combobox<object, "multiple">
          isDisabled={!hasResults}
          label="Failure Type"
          onChange={(keys) => {
            setSelectedTaskStatuses(keys.map(String));
            sendEvent({
              name: "Filtered test analysis tab",
              "filter.by": "task statuses",
            });
          }}
          placeholder="Select a task status"
          selectionMode="multiple"
          value={selectedTaskStatuses}
        >
          {taskStatuses.map((status) => {
            const label = taskStatusToCopy[status] ?? status;
            return (
              <ComboboxItem key={status} id={status} textValue={label}>
                {label}
              </ComboboxItem>
            );
          })}
        </Combobox>
        <Combobox<object, "multiple">
          dropdownWidthBasis="option"
          isDisabled={!hasResults}
          label="Build Variant"
          onChange={(keys) => {
            setSelectedBuildVariants(keys.map(String));
            sendEvent({
              name: "Filtered test analysis tab",
              "filter.by": "build variant",
            });
          }}
          placeholder="Select a build variant"
          selectionMode="multiple"
          value={selectedBuildVariants}
        >
          {buildVariants.map(({ buildVariant, buildVariantDisplayName }) => (
            <ComboboxItem
              key={buildVariant}
              id={buildVariant}
              textValue={buildVariantDisplayName}
            >
              {buildVariantDisplayName}
            </ComboboxItem>
          ))}
        </Combobox>
      </div>
      {hasResults && (
        <div className={styles.subheader}>
          <Body>
            {totalFilteredTestCount}/{totalTestCount} Failed{" "}
            {pluralize("Test", totalFilteredTestCount)}
          </Body>
          <Button
            data-testid="clear-filter-button"
            isDisabled={!hasFiltersApplied}
            onPress={() => {
              setQueryParams({
                [TestAnalysisQueryParams.Statuses]: [],
                [TestAnalysisQueryParams.Variants]: [],
                [TestAnalysisQueryParams.TestName]: "",
              });
            }}
            size="small"
          >
            Clear Filters
          </Button>
          {hasFiltersApplied && <Disclaimer>Filters applied</Disclaimer>}
        </div>
      )}
    </>
  );
};

export default FilterGroup;
