import { useMemo } from "react";
import styled from "@emotion/styled";
import { Button, Size as ButtonSize } from "@leafygreen-ui/button";
import { Align, Justify, Tooltip } from "@leafygreen-ui/tooltip";
import { Subtitle } from "@leafygreen-ui/typography";
import { Link } from "@via-ds/components/typography";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { size } from "@evg-ui/lib/constants/tokens";
import { useTaskAnalytics } from "analytics";
import { processFilesWithAssociatedLinks } from "./AssociatedLinks";
import { FileTableRow, GroupedFilesFile } from "./types";

const getColumns = (
  taskAnalytics: ReturnType<typeof useTaskAnalytics>,
): ViaColumnDef<FileTableRow>[] => [
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    meta: {
      width: "90%",
    },
    cell: ({ row }) => {
      const { link, name, urlParsley } = row.original;
      if (link === null) {
        return name;
      }
      const parentFile = row.getParentRow()?.original;
      if (parentFile) {
        return (
          <Link
            data-testid="associated-link"
            href={link}
            linkStyle="internal"
            onPress={() => {
              taskAnalytics.sendEvent({
                name: "Clicked task file associated link",
                "file.name": parentFile.name,
                "link.name": name,
              });
            }}
            rel="noopener noreferrer"
            target="_blank"
          >
            {name}
          </Link>
        );
      }
      return (
        <Link
          data-testid="file-link"
          href={link}
          linkStyle="internal"
          onPress={() => {
            taskAnalytics.sendEvent({
              name: "Clicked task file link",
              "parsley.is_available": urlParsley !== null,
              "file.name": name,
            });
          }}
          rel="noopener noreferrer"
          target="_blank"
        >
          {name}
        </Link>
      );
    },
  },
  {
    accessorKey: "urlParsley",
    header: "",
    enableSorting: false,
    cell: ({ row }) => {
      if (row.depth > 0) {
        return null;
      }
      const { name, urlParsley } = row.original;
      return (
        <Tooltip
          align={Align.Top}
          enabled={urlParsley === null}
          justify={Justify.Middle}
          trigger={
            <Button
              data-testid="parsley-link"
              disabled={urlParsley === null}
              href={urlParsley ?? undefined}
              onClick={() => {
                taskAnalytics.sendEvent({
                  name: "Clicked task file Parsley link",
                  "file.name": name,
                });
              }}
              size={ButtonSize.Small}
            >
              Parsley
            </Button>
          }
        >
          Only plain text files can be opened in Parsley.
        </Tooltip>
      );
    },
  },
];

interface GroupedFileTableProps {
  files: GroupedFilesFile[];
  taskName?: string;
}

const GroupedFileTable: React.FC<GroupedFileTableProps> = ({
  files,
  taskName,
}) => {
  const taskAnalytics = useTaskAnalytics();

  const memoizedColumns = useMemo(
    () => getColumns(taskAnalytics),
    [taskAnalytics],
  );

  const tableData = useMemo(
    () => processFilesWithAssociatedLinks(files),
    [files],
  );

  const table = useTable<FileTableRow>({
    data: tableData,
    columns: memoizedColumns,
    defaultColumn: {
      enableColumnFilter: false,
    },
    initialState: {
      expanded: true,
    },
  });

  return (
    <Container>
      {taskName && <Subtitle>{taskName}</Subtitle>}
      <ViaBaseTable
        data-testid="files-table"
        shouldAlternateRowColor
        table={table}
      />
    </Container>
  );
};

const Container = styled.div`
  margin-bottom: ${size.m};
`;

export default GroupedFileTable;
