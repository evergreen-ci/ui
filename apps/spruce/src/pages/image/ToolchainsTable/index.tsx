import { useState } from "react";
import { useQuery } from "@apollo/client/react";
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
  ImageToolchainsQuery,
  ImageToolchainsQueryVariables,
  Toolchain,
} from "gql/generated/types";
import { IMAGE_TOOLCHAINS } from "gql/queries";

type ToolchainsTableProps = {
  imageId: string;
};

export const ToolchainsTable: React.FC<ToolchainsTableProps> = ({
  imageId,
}) => {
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
  } = useQuery<ImageToolchainsQuery, ImageToolchainsQueryVariables>(
    IMAGE_TOOLCHAINS,
    {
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
    },
  );
  useErrorToast(error, "There was an error loading image toolchains");

  const toolchains = imageData?.image?.toolchains?.data ?? [];

  const { toolchains: toolchainCounts } =
    (imageData ?? previousData)?.image ?? {};
  const numTotalItems =
    toolchainCounts?.filteredCount ?? toolchainCounts?.totalCount;

  const table = useTable<Toolchain>({
    columns,
    data: toolchains,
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
          "table.name": "Toolchains",
          "table.filters": f,
        }),
    ),
    onPaginationChange: onChangeHandler<PaginationState>(setPagination, (p) =>
      sendEvent({
        name: "Changed table pagination",
        "table.name": "Toolchains",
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
      data-testid="toolchains-table"
      loading={loading}
      loadingRows={pagination.pageSize}
      numTotalItems={numTotalItems}
      shouldAlternateRowColor
      table={table}
      usePagination
    />
  );
};

const columns: ViaColumnDef<Toolchain>[] = [
  {
    header: "Name",
    accessorKey: "name",
    enableColumnFilter: true,
    meta: {
      search: {
        "data-testid": "toolchain-name-filter",
        placeholder: "Name regex",
      },
    },
  },
  {
    header: "Path",
    accessorKey: "path",
  },
  {
    header: "Version",
    accessorKey: "version",
  },
];
