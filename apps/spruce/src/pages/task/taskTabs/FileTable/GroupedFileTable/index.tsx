import { useMemo } from "react";
import { Button, LinkButton } from "@via-ds/components/button";
import { H4, Link } from "@via-ds/components/typography";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { useTaskAnalytics } from "analytics";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";
import { processFilesWithAssociatedLinks } from "./AssociatedLinks";
import styles from "./index.module.css";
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
        <DisabledButtonTooltip
          isDisabled={urlParsley === null}
          reason="Only plain text files can be opened in Parsley."
        >
          {urlParsley === null ? (
            <Button data-testid="parsley-link" isDisabled size="small">
              Parsley
            </Button>
          ) : (
            <LinkButton
              data-testid="parsley-link"
              href={urlParsley}
              onPress={() => {
                taskAnalytics.sendEvent({
                  name: "Clicked task file Parsley link",
                  "file.name": name,
                });
              }}
              size="small"
            >
              Parsley
            </LinkButton>
          )}
        </DisabledButtonTooltip>
      );
    },
  },
];

interface GroupedFileTableProps {
  files: GroupedFilesFile[];
  loading?: boolean;
  taskName?: string;
}

const GroupedFileTable: React.FC<GroupedFileTableProps> = ({
  files,
  loading,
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
    <div className={styles.container}>
      {taskName && <H4>{taskName}</H4>}
      <ViaBaseTable
        data-testid="files-table"
        loading={loading}
        shouldAlternateRowColor
        table={table}
      />
    </div>
  );
};

export default GroupedFileTable;
