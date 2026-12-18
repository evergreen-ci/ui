import { useMemo, useState } from "react";
import { Button, LinkButton } from "@via-ds/components/button";
import TestStatusBadge from "@evg-ui/lib/components/Badge/TestStatusBadge";
import { WordBreak } from "@evg-ui/lib/components/styles";
import {
  ColumnFiltersState,
  ViaBaseTable,
  ViaColumnDef,
  filterFns,
  getFilteredRowModel,
  onChangeHandler,
  useTable,
} from "@evg-ui/lib/components/Table";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { TestStatus } from "@evg-ui/lib/types/test";
import { isValidHttpUrl } from "@evg-ui/lib/utils/url";
import { useTaskHistoryAnalytics } from "analytics";
import { TaskHistoryOptions, TaskHistoryTask } from "../types";
import styles from "./FailedTestsTable.module.css";

type FailedTests = TaskHistoryTask["tests"];
type FailedTestResult = FailedTests["testResults"][number];

const DEFAULT_PAGE_SIZE = 5;

interface CommitDetailsCardProps {
  tests: FailedTests;
}

const FailedTestsTable: React.FC<CommitDetailsCardProps> = ({ tests }) => {
  const { testResults } = tests;

  const { sendEvent } = useTaskHistoryAnalytics();

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [, setFailingTest] = useQueryParam<string>(
    TaskHistoryOptions.FailingTest,
    "",
  );

  const columns = useMemo(
    () =>
      getColumns({
        onClickLogs: (testName) =>
          sendEvent({
            name: "Clicked test log link",
            "test.name": testName,
          }),
        onClickSearchFailure: (testName) => {
          sendEvent({
            name: "Filtered to test failure",
            "test.name": testName,
          });
          setFailingTest(testName);
        },
      }),
    [sendEvent, setFailingTest],
  );

  const table = useTable<FailedTestResult>({
    columns,
    data: testResults ?? [],
    defaultColumn: {
      enableColumnFilter: false,
      enableSorting: false,
    },
    getFilteredRowModel: getFilteredRowModel(),
    onColumnFiltersChange: onChangeHandler<ColumnFiltersState>(
      setColumnFilters,
      (f) =>
        sendEvent({
          name: "Filtered table",
          "table.filters": f,
        }),
    ),
    initialState: {
      pagination: { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE },
    },
    state: {
      columnFilters,
    },
    withPagination: true,
  });

  return (
    <div className={styles.tableContainer}>
      <ViaBaseTable
        data-testid="failing-tests-changes-table"
        numTotalItems={table.getFilteredRowModel().rows.length}
        shouldAlternateRowColor
        table={table}
        usePagination={testResults.length > DEFAULT_PAGE_SIZE}
      />
    </div>
  );
};

export default FailedTestsTable;

const getColumns = ({
  onClickLogs,
  onClickSearchFailure,
}: {
  onClickLogs: (testName: string) => void;
  onClickSearchFailure: (testName: string) => void;
}): ViaColumnDef<FailedTestResult>[] => [
  {
    accessorKey: "testFile",
    header: "Test Failure Name",
    enableColumnFilter: true,
    filterFn: filterFns.includesString,
    meta: {
      search: {
        "data-testid": "test-name-filter",
        placeholder: "Test name",
      },
      width: "60%",
    },
    cell: ({ getValue }) => <WordBreak>{getValue() as string}</WordBreak>,
  },
  {
    accessorKey: "status",
    header: "Failure Type",
    meta: { width: "80px" },
    cell: ({ getValue }) => (
      <TestStatusBadge status={getValue() as TestStatus} />
    ),
  },
  {
    header: "Actions",
    cell: ({
      row: {
        original: {
          logs: { urlParsley },
          testFile,
        },
      },
    }) => {
      const safeUrlParsley = isValidHttpUrl(urlParsley) ? urlParsley : null;
      return (
        <div className={styles.buttonContainer}>
          <Button onPress={() => onClickSearchFailure(testFile)} size="small">
            Search Failure
          </Button>
          {safeUrlParsley && (
            <LinkButton
              href={safeUrlParsley}
              onPress={() => onClickLogs(testFile)}
              size="small"
              target="_blank"
            >
              Logs
            </LinkButton>
          )}
        </div>
      );
    },
  },
];
