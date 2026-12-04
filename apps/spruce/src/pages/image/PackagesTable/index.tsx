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
  ImagePackagesQuery,
  ImagePackagesQueryVariables,
  Package,
} from "gql/generated/types";
import { IMAGE_PACKAGES } from "gql/queries";

type PackagesTableProps = {
  imageId: string;
};

export const PackagesTable: React.FC<PackagesTableProps> = ({ imageId }) => {
  const { sendEvent } = useImageAnalytics();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const {
    data: packagesData,
    error,
    loading,
    previousData,
  } = useQuery<ImagePackagesQuery, ImagePackagesQueryVariables>(
    IMAGE_PACKAGES,
    {
      variables: {
        imageId,
        opts: {
          page: pagination.pageIndex,
          limit: pagination.pageSize,
          name: columnFilters.find((filter) => filter.id === "name")
            ?.value as string,
        },
      },
    },
  );
  useErrorToast(error, "There was an error loading image packages");

  const packages = packagesData?.image?.packages.data ?? [];

  const { packages: packageCounts } =
    (packagesData ?? previousData)?.image ?? {};
  const numPackages = packageCounts?.filteredCount ?? packageCounts?.totalCount;

  const table = useTable<Package>({
    columns,
    data: packages,
    defaultColumn: {
      enableColumnFilter: false,
    },
    manualPagination: true,
    manualFiltering: true,
    rowCount: numPackages,
    state: {
      pagination,
      columnFilters,
    },
    onColumnFiltersChange: onChangeHandler<ColumnFiltersState>(
      setColumnFilters,
      (f) =>
        sendEvent({
          name: "Filtered table",
          "table.name": "Packages",
          "table.filters": f,
        }),
    ),
    onPaginationChange: onChangeHandler<PaginationState>(setPagination, (p) =>
      sendEvent({
        name: "Changed table pagination",
        "table.name": "Packages",
        "table.pagination": p,
      }),
    ),
  });

  return (
    <ViaBaseTable
      data-loading={loading}
      data-testid="packages-table"
      loading={loading}
      loadingRows={pagination.pageSize}
      numTotalItems={numPackages}
      shouldAlternateRowColor
      table={table}
      usePagination
    />
  );
};

const columns: ViaColumnDef<Package>[] = [
  {
    header: "Name",
    accessorKey: "name",
    enableColumnFilter: true,
    meta: {
      search: {
        "data-testid": "package-name-filter",
        placeholder: "Name regex",
      },
    },
  },
  {
    header: "Manager",
    accessorKey: "manager",
  },
  {
    header: "Version",
    accessorKey: "version",
  },
];
