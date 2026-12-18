import { Link } from "@via-ds/components/typography";
import { WordBreak } from "@evg-ui/lib/components/styles";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { useVersionAnalytics } from "analytics";
import { getFileDiffRoute } from "constants/routes";
import { FileDiffsFragment } from "gql/generated/types";
import { FileDiffText } from "./DiffStat";

interface TableProps {
  disableDiffLinks?: boolean;
  fileDiffs: FileDiffsFragment[];
  loading?: boolean;
  patchId: string;
  moduleIndex: number;
}
export const Table: React.FC<TableProps> = ({
  disableDiffLinks = false,
  fileDiffs,
  loading = false,
  moduleIndex,
  patchId,
}) => {
  const { sendEvent } = useVersionAnalytics(patchId);
  const table = useTable<FileDiffsFragment>({
    columns: getColumns({ patchId, moduleIndex, disableDiffLinks, sendEvent }),
    data: fileDiffs ?? [],
    enableColumnFilters: false,
    enableSorting: false,
  });

  return (
    <ViaBaseTable
      data-testid="code-changes-table"
      loading={loading}
      shouldAlternateRowColor
      table={table}
    />
  );
};

const getColumns = ({
  disableDiffLinks,
  moduleIndex,
  patchId,
  sendEvent,
}: {
  patchId: string;
  moduleIndex: number;
  disableDiffLinks: boolean;
  sendEvent: ReturnType<typeof useVersionAnalytics>["sendEvent"];
}): ViaColumnDef<FileDiffsFragment>[] => [
  {
    accessorKey: "fileName",
    header: "File Name",
    meta: { width: "70%" },
    cell: ({
      getValue,
      row: {
        original: { fileName },
      },
    }) => {
      if (disableDiffLinks) {
        return (
          <span data-testid="file-link">
            <WordBreak>{getValue() as string}</WordBreak>
          </span>
        );
      }
      const fileDiffRoute = getFileDiffRoute(patchId, fileName, moduleIndex);
      return (
        <Link
          data-testid="file-link"
          href={fileDiffRoute}
          onPress={() =>
            sendEvent({
              name: "Clicked code changes diff link",
              "diff.format": "html",
              "diff.type": "file",
            })
          }
        >
          <WordBreak>{getValue() as string}</WordBreak>
        </Link>
      );
    },
  },
  {
    accessorKey: "additions",
    header: "Additions",
    cell: ({ getValue }) => (
      <FileDiffText type="+" value={getValue() as number} />
    ),
  },
  {
    accessorKey: "deletions",
    header: "Deletions",
    cell: ({ getValue }) => (
      <FileDiffText type="-" value={getValue() as number} />
    ),
  },
];
