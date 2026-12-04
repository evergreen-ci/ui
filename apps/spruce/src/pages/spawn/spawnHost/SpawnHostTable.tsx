import styled from "@emotion/styled";
import { Badge } from "@leafygreen-ui/badge";
import { TableSlot } from "@via-ds/components/table";
import { ToggleButton } from "@via-ds/components/toggle-button";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
import { formatDistanceToNow } from "date-fns";
import { WordBreak } from "@evg-ui/lib/components/styles";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { size } from "@evg-ui/lib/constants/tokens";
import { useQueryParam } from "@evg-ui/lib/hooks";
import HostStatusBadge from "components/HostStatusBadge";
import { DoesNotExpire } from "components/Spawn";
import { useTableDetailsPanel } from "components/TableDetailsPanel";
import { HostStatus } from "types/host";
import { MyHost, QueryParams } from "types/spawn";
import SpawnHostCard from "./SpawnHostCard";
import { SpawnHostTableActions } from "./SpawnHostTableActions";

interface SpawnHostTableProps {
  hosts: MyHost[];
}

export const SpawnHostTable: React.FC<SpawnHostTableProps> = ({ hosts }) => {
  const [selectedHost] = useQueryParam(QueryParams.Host, "");
  const table = useTable<MyHost>({
    columns,
    data: hosts,
    defaultColumn: {
      enableColumnFilter: false,
      enableSorting: false,
      // Handle bug in sorting order
      // https://github.com/TanStack/table/issues/4289
      sortDescFirst: false,
    },
    getRowId: ({ id }) => id,
    allowsMultipleOpenRows: false,
  });

  useTableDetailsPanel(table, {
    id: "spawn-hosts",
    getTitle: ({ id }) => id,
    renderContent: renderHostCard,
    initialOpenRowId: selectedHost,
  });

  return (
    <ViaBaseTable
      data-testid="spawn-host-table"
      shouldAlternateRowColor
      table={table}
    />
  );
};

const getHostName = ({ displayName, id }: MyHost) => displayName || id;

const renderHostCard = (host: MyHost) => <SpawnHostCard host={host} />;

const columns: ViaColumnDef<MyHost>[] = [
  {
    header: "Host",
    accessorKey: "id",
    enableSorting: true,
    cell: ({ row }) =>
      row.original.distro?.isVirtualWorkStation ? (
        <FlexContainer>
          <NoWrap>{getHostName(row.original)}</NoWrap>
          <Badge>Workstation</Badge>
        </FlexContainer>
      ) : (
        <WordBreak>{getHostName(row.original)}</WordBreak>
      ),
  },
  {
    header: "Distro",
    accessorKey: "distro.id",
    enableSorting: true,
    cell: ({ getValue }) => <WordBreak>{getValue() as string}</WordBreak>,
  },
  {
    header: "Status",
    accessorKey: "status",
    enableSorting: true,
    cell: ({ getValue }) => (
      <HostStatusBadge status={getValue() as HostStatus} />
    ),
  },
  {
    header: "Expires In",
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    accessorFn: ({ expiration }) => new Date(expiration),
    enableSorting: true,
    cell: ({ getValue, row }) =>
      row.original.noExpiration
        ? DoesNotExpire
        : formatDistanceToNow(getValue() as Date),
  },
  {
    header: "Uptime",
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    accessorFn: ({ uptime }) => new Date(uptime),
    enableSorting: true,
    cell: ({ getValue }) => formatDistanceToNow(getValue() as Date),
  },
  {
    header: "Actions",
    cell: ({ row }) => <SpawnHostTableActions host={row.original} />,
  },
  {
    id: "details",
    header: "Details",
    cell: () => (
      <ToggleButton slot={TableSlot.PanelToggle}>
        <InfoWithCircle slot="icon" />
      </ToggleButton>
    ),
  },
];

const FlexContainer = styled.div`
  align-items: baseline;
  display: flex;
  gap: ${size.xs};
`;

const NoWrap = styled.span`
  white-space: nowrap;
`;
