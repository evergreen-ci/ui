import { useEffect, useState } from "react";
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

  const [defaultOpenRowIds] = useState(() =>
    initialOpenRowId && initialOpenRowId in table.getCoreRowModel().rowsById
      ? [initialOpenRowId]
      : [],
  );

  useEffect(() => {
    if (defaultOpenRowIds.length) {
      setSelectedBottomPanelKey(TABLE_DETAILS_PANEL_KEY);
    }
  }, [defaultOpenRowIds, setSelectedBottomPanelKey]);

  useTableDetails(table, {
    id,
    defaultOpenRowIds,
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
