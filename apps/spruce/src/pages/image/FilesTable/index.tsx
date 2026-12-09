import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { WordBreak } from "@evg-ui/lib/components/styles";
import {
  ColumnFiltersState,
  PaginationState,
  ViaBaseTable,
  ViaColumnDef,
  onChangeHandler,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DEFAULT_PAGE_SIZE } from "@evg-ui/lib/constants/pagination";
import { useErrorToast } from "@evg-ui/lib/hooks";
import { useImageAnalytics } from "analytics";
import {
  ImageFile,
  ImageFilesQuery,
  ImageFilesQueryVariables,
} from "gql/generated/types";
import { IMAGE_FILES } from "gql/queries";

type FilesTableProps = {
  imageId: string;
};

export const FilesTable: React.FC<FilesTableProps> = ({ imageId }) => {
  const { sendEvent } = useImageAnalytics();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const {
    data: imageData,
    error,
    loading,
    previousData,
  } = useQuery<ImageFilesQuery, ImageFilesQueryVariables>(IMAGE_FILES, {
    variables: {
      imageId,
      opts: {
        page: pagination.pageIndex,
        limit: pagination.pageSize,
        name:
          (columnFilters.find((filter) => filter.id === "name")
            ?.value as string) ?? undefined,
      },
    },
  });
  useErrorToast(error, "There was an error loading image files");

  const files = imageData?.image?.files?.data ?? [];

  const { files: fileCounts } = (imageData ?? previousData)?.image ?? {};
  const numTotalItems = fileCounts?.filteredCount ?? fileCounts?.totalCount;

  const table = useTable<ImageFile>({
    columns,
    data: files,
    defaultColumn: {
      enableColumnFilter: false,
    },
    manualFiltering: true,
    manualPagination: true,
    onColumnFiltersChange: onChangeHandler<ColumnFiltersState>(
      setColumnFilters,
      (f) =>
        sendEvent({
          name: "Filtered table",
          "table.name": "Files",
          "table.filters": f,
        }),
    ),
    onPaginationChange: onChangeHandler<PaginationState>(setPagination, (p) =>
      sendEvent({
        name: "Changed table pagination",
        "table.name": "Files",
        "table.pagination": p,
      }),
    ),
    state: {
      pagination,
      columnFilters,
    },
  });

  return (
    <ViaBaseTable
      data-loading={loading}
      data-testid="files-table"
      loading={loading}
      loadingRows={pagination.pageSize}
      numTotalItems={numTotalItems}
      shouldAlternateRowColor
      table={table}
      usePagination
    />
  );
};

const columns: ViaColumnDef<ImageFile>[] = [
  {
    header: "Name",
    accessorKey: "name",
    enableColumnFilter: true,
    meta: {
      search: {
        "data-testid": "file-name-filter",
        placeholder: "Name regex",
      },
    },
    cell: ({ getValue }) => <WordBreak>{getValue() as string}</WordBreak>,
  },
  {
    header: "Path",
    accessorKey: "path",
    cell: ({ getValue }) => <WordBreak>{getValue() as string}</WordBreak>,
  },
  {
    header: "File SHA",
    accessorKey: "version",
    cell: ({ getValue }) => <WordBreak all>{getValue() as string}</WordBreak>,
  },
];
