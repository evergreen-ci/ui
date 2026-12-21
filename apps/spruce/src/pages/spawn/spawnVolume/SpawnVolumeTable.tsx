import { useMemo } from "react";
import styled from "@emotion/styled";
import { InfoSprinkle } from "@leafygreen-ui/info-sprinkle";
import { TableSlot } from "@via-ds/components/table";
import { ToggleButton } from "@via-ds/components/toggle-button";
import { Link } from "@via-ds/components/typography";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
import { formatDistanceToNow } from "date-fns";
import { WordBreak } from "@evg-ui/lib/components/styles";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
  useTableDetailsPanel,
} from "@evg-ui/lib/components/Table";
import { size } from "@evg-ui/lib/constants/tokens";
import { useQueryParam } from "@evg-ui/lib/hooks";
import { DoesNotExpire } from "components/Spawn";
import { getSpawnHostRoute } from "constants/routes";
import { MyVolume, QueryParams, TableVolume } from "types/spawn";
import { SpawnVolumeCard } from "./SpawnVolumeCard";
import { SpawnVolumeTableActions } from "./SpawnVolumeTableActions";
import { VolumeStatusBadge } from "./VolumeStatusBadge";

interface SpawnVolumeTableProps {
  maxSpawnableLimit: number;
  volumes: MyVolume[];
}

export const SpawnVolumeTable: React.FC<SpawnVolumeTableProps> = ({
  maxSpawnableLimit,
  volumes,
}) => {
  const [selectedVolume] = useQueryParam(QueryParams.Volume, "");

  const columns = useMemo(
    () => getColumns(maxSpawnableLimit),
    [maxSpawnableLimit],
  );

  const table = useTable<TableVolume>({
    columns,
    data: volumes,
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
    id: "spawn-volumes",
    getTitle: getVolumeName,
    renderContent: renderVolumeCard,
    initialOpenRowId: selectedVolume,
  });

  return (
    <ViaBaseTable
      data-testid="spawn-volume-table"
      shouldAlternateRowColor
      table={table}
    />
  );
};

const renderVolumeCard = (volume: TableVolume) => (
  <SpawnVolumeCard volume={volume} />
);

const getVolumeName = ({ displayName, id }: TableVolume) => displayName || id;

const getColumns = (maxSpawnableLimit: number): ViaColumnDef<TableVolume>[] => [
  {
    header: "Volume",
    accessorFn: getVolumeName,
    enableSorting: true,
    cell: ({ getValue }) => (
      <WordBreak data-testid="vol-name">{getValue() as string}</WordBreak>
    ),
    meta: { width: "27%" },
  },
  {
    header: "Mounted On",
    accessorFn: ({ host }) => host?.displayName || host?.id,
    enableSorting: true,
    cell: ({ getValue, row }) => {
      const hostId = row.original.host?.id;
      return (
        hostId && (
          <Link
            data-testid="host-link"
            href={getSpawnHostRoute({ host: hostId })}
          >
            <WordBreak>{getValue() as string}</WordBreak>
          </Link>
        )
      );
    },
    meta: { width: "27%" },
  },
  {
    header: "Status",
    accessorKey: "host.id",
    enableSorting: true,
    cell: ({ getValue, row }) => {
      const hostId = getValue() as string;
      const { migrating } = row.original;
      return <VolumeStatusBadge hostId={hostId} migrating={migrating} />;
    },
  },
  {
    header: "Expires In",
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    accessorFn: ({ expiration }) => new Date(expiration),
    enableSorting: true,
    cell: ({ getValue, row }) => {
      const expiration = getValue() as Date;
      const { noExpiration } = row.original;
      const isUnexpirable = noExpiration || !expiration;
      return (
        <>
          {isUnexpirable ? DoesNotExpire : formatDistanceToNow(expiration)}
          {!isUnexpirable && row.original.host && (
            <InfoContainer>
              <InfoSprinkle>
                Expiration is not applicable to mounted volumes.
              </InfoSprinkle>
            </InfoContainer>
          )}
        </>
      );
    },
  },
  {
    header: "Actions",
    cell: ({ row }) => (
      <SpawnVolumeTableActions
        maxSpawnableLimit={maxSpawnableLimit}
        volume={row.original}
      />
    ),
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

const InfoContainer = styled.div`
  position: relative;
  left: ${size.xxs};
`;
