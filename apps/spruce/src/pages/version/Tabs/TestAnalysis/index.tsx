import { useEffect, useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { BasicEmptyState } from "@via-ds/components/empty-state";
import { Skeleton } from "@via-ds/components/skeleton";
import { Body, H3, Text } from "@via-ds/components/typography";
import pluralize from "pluralize";
import { useToastContext } from "@evg-ui/lib/context/toast";
import { useErrorToast, useQueryParam } from "@evg-ui/lib/hooks";
import { reportError } from "@evg-ui/lib/utils/errorReporting";
import { useVersionAnalytics } from "analytics";
import { failedTaskStatuses } from "constants/task";
import {
  TestAnalysisQuery,
  TestAnalysisQueryVariables,
} from "gql/generated/types";
import { TEST_ANALYSIS } from "gql/queries";
import { TestAnalysisQueryParams } from "types/task";
import FilterGroup from "./FilterGroup";
import GroupedTestMapList from "./GroupedTestMapList";
import styles from "./index.module.css";
import { countTotalTests, filterGroupedTests, groupTestsByName } from "./utils";

interface TestAnalysisProps {
  versionId: string;
}
const TestAnalysis: React.FC<TestAnalysisProps> = ({ versionId }) => {
  const [selectedTaskStatuses] = useQueryParam<string[]>(
    TestAnalysisQueryParams.Statuses,
    [],
  );

  const [selectedBuildVariants] = useQueryParam<string[]>(
    TestAnalysisQueryParams.Variants,
    [],
  );

  const [testName] = useQueryParam<string | undefined>(
    TestAnalysisQueryParams.TestName,
    "",
  );

  const { sendEvent } = useVersionAnalytics(versionId);
  const dispatchToast = useToastContext();
  const { data, error, loading } = useQuery<
    TestAnalysisQuery,
    TestAnalysisQueryVariables
  >(TEST_ANALYSIS, {
    variables: {
      versionId,
      options: {
        statuses: failedTaskStatuses,
      },
      opts: {
        statuses: ["fail"],
      },
    },
  });
  useErrorToast(error, "Error fetching test analysis");

  const groupedTestsMap = useMemo(
    () => groupTestsByName(data ? data?.version?.tasks?.data : []),
    [data],
  );

  let testNameRegex = /./;
  try {
    testNameRegex = new RegExp(testName || "", "i");
  } catch (e) {
    reportError(new Error(`Invalid Regexp: ${e}`)).severe();
    dispatchToast.error(`Invalid Regexp: ${e}`);
  }

  const filteredGroupedTestsMap = filterGroupedTests(
    groupedTestsMap,
    testNameRegex,
    selectedTaskStatuses,
    selectedBuildVariants,
  );

  const groupedTestsMapEntries = Array.from(
    filteredGroupedTestsMap.entries(),
  ).sort((a, b) => b[1].length - a[1].length);

  const numberOfTestsThatFailedOnMoreThanOneTask =
    groupedTestsMapEntries.filter(([, tasks]) => tasks.length > 1).length;

  const totalTestCount = countTotalTests(groupedTestsMap);
  const totalFilteredTestCount = countTotalTests(filteredGroupedTestsMap);

  const hasMatchingResults = totalFilteredTestCount > 0;
  const hasResults = Boolean(data) && totalTestCount > 0;

  useEffect(() => {
    if (data) {
      const numReoccurringTests = Array.from(groupedTestsMap.values()).filter(
        (tasks) => tasks.length > 1,
      ).length;
      sendEvent({
        name: "System Event test analysis tab stats",
        has_reoccurring_tests: numReoccurringTests > 0,
        num_reoccurring_tests: numReoccurringTests,
        num_tests: totalTestCount,
        num_failed_tasks: data?.version?.tasks?.data.length,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  return (
    <div className={styles.container}>
      {loading ? (
        <Skeleton isLoading>
          <div
            aria-busy="true"
            aria-label="Loading test analysis"
            className={styles.loading}
            role="status"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Text key={index} aria-hidden="true">
                Failed test
              </Text>
            ))}
          </div>
        </Skeleton>
      ) : (
        <>
          <H3 className={styles.title}>
            {numberOfTestsThatFailedOnMoreThanOneTask}{" "}
            {pluralize("test", numberOfTestsThatFailedOnMoreThanOneTask)} failed
            across more than one task
          </H3>
          <Body>
            This page provides an overview of all test failures in the current
            version. If a test fails across multiple tasks, it could suggest a
            flaky test or a broader issue.
          </Body>
          <FilterGroup
            groupedTestsMap={groupedTestsMap}
            hasResults={hasResults}
            totalFilteredTestCount={totalFilteredTestCount}
            totalTestCount={totalTestCount}
            versionId={versionId}
          />
          <GroupedTestMapList groupedTestsMapEntries={groupedTestsMapEntries} />
          {!hasMatchingResults && (
            <BasicEmptyState>
              <Text slot="title">
                {`No ${hasResults ? "matching " : ""}failed tests found`}
              </Text>
            </BasicEmptyState>
          )}
        </>
      )}
    </div>
  );
};

export default TestAnalysis;
