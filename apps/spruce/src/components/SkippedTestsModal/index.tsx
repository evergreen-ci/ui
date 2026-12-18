import { useMemo, useState } from "react";
import { Button } from "@via-ds/components/button";
import { SearchField } from "@via-ds/components/search-field";
import { Content } from "@via-ds/components/structure";
import type { ViaTableDataType } from "@via-ds/components/table";
import { Disclaimer } from "@via-ds/components/typography";
import Download from "@via-ds/icons/Download";
import {
  TablePlaceholder,
  ViaBaseTable,
  ViaColumnDef,
  ViaRowData,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import styles from "./index.module.css";

interface SkippedTestsModalProps<T extends ViaRowData> {
  columns: ViaColumnDef<T>[];
  getSearchText: (row: T) => string;
  loading?: boolean;
  onClickDownload: () => void;
  open: boolean;
  rows: ViaTableDataType<T>[];
  searchPlaceholder: string;
  setOpen: (open: boolean) => void;
  subtitle: string;
  totalCount: number;
}

export const SkippedTestsModal = <T extends ViaRowData>({
  columns,
  getSearchText,
  loading = false,
  onClickDownload,
  open,
  rows,
  searchPlaceholder,
  setOpen,
  subtitle,
  totalCount,
}: SkippedTestsModalProps<T>) => {
  const [search, setSearch] = useState("");

  const visibleRows = useMemo(
    () =>
      rows.filter((row) =>
        getSearchText(row).toLowerCase().includes(search.toLowerCase()),
      ),
    [rows, getSearchText, search],
  );

  const table = useTable<T>({
    columns,
    data: visibleRows,
    enableColumnFilters: false,
  });

  return (
    <DisplayModal
      data-testid="skipped-tests-modal"
      isOpen={open}
      onOpenChange={setOpen}
      size="large"
      subtitle={subtitle}
      title="Tests skipped by TSS"
    >
      <Content>
        <div className={styles.headerRow}>
          <SearchField
            aria-label={searchPlaceholder}
            onChange={setSearch}
            placeholder={searchPlaceholder}
            value={search}
          />
          <Button
            data-testid="skipped-tests-download"
            isDisabled={loading}
            onPress={onClickDownload}
          >
            <Download role="presentation" />
            Download JSON
          </Button>
        </div>
        {!loading && rows.length < totalCount && (
          <Disclaimer data-testid="skipped-tests-truncation-note">
            Showing the first {rows.length} of {totalCount} tests. Download the
            JSON for all available stored tests.
          </Disclaimer>
        )}
        <div className={styles.overflowContainer}>
          <ViaBaseTable
            data-testid="skipped-tests-table"
            emptyComponent={<TablePlaceholder message="No matching tests." />}
            loading={loading}
            loadingRows={5}
            shouldAlternateRowColor
            table={table}
          />
        </div>
      </Content>
    </DisplayModal>
  );
};
