import { useEffect, useMemo, useState } from "react";
import { useAppLayout } from "@via-ds/components/app-layout";
import { BottomPanelCloseButton } from "@via-ds/components/bottom-panel";
import { Content, Header } from "@via-ds/components/structure";
import {
  TABLE_DETAILS_PANEL_KEY,
  type ViaRowData,
  type ViaTable,
  useTableDetails,
} from "@via-ds/components/table";
import { Text } from "@via-ds/components/typography";

interface TableDetailsPanelOptions<T extends ViaRowData> {
  id: string;
  getTitle: (row: T) => string;
  renderContent: (row: T) => React.ReactNode;
  initialOpenRowId?: string;
}

export const useTableDetailsPanel = <T extends ViaRowData>(
  table: ViaTable<T>,
  {
    getTitle,
    id,
    initialOpenRowId,
    renderContent,
  }: TableDetailsPanelOptions<T>,
) => {
  const { setSelectedBottomPanelKey } = useAppLayout();

  const [initialOpenRowIds] = useState(() =>
    initialOpenRowId && initialOpenRowId in table.getCoreRowModel().rowsById
      ? [initialOpenRowId]
      : [],
  );
  const [openRowIds, setOpenRowIds] = useState(initialOpenRowIds);
  const { rowsById } = table.getCoreRowModel();
  const visibleOpenRowIds = useMemo(
    () => openRowIds.filter((rowId) => rowId in rowsById),
    [openRowIds, rowsById],
  );
  const hasLostOpenRows =
    openRowIds.length > 0 && visibleOpenRowIds.length === 0;

  useEffect(() => {
    if (initialOpenRowIds.length) {
      setSelectedBottomPanelKey(TABLE_DETAILS_PANEL_KEY);
    }
  }, [initialOpenRowIds, setSelectedBottomPanelKey]);

  useEffect(() => {
    if (hasLostOpenRows) {
      setSelectedBottomPanelKey(null);
    }
  }, [hasLostOpenRows, setSelectedBottomPanelKey]);

  useTableDetails(table, {
    id,
    openRowIds: visibleOpenRowIds,
    onOpenRowIdsChange: setOpenRowIds,
    getRowLabel: ({ original }) => getTitle(original),
    render: ({ clear, rows: [row] }) =>
      row ? (
        <>
          <Header>
            <Text slot="title">{getTitle(row.original)}</Text>
            <BottomPanelCloseButton
              aria-label="Close details"
              onPress={clear}
            />
          </Header>
          <Content isScrollable>{renderContent(row.original)}</Content>
        </>
      ) : null,
  });
};
