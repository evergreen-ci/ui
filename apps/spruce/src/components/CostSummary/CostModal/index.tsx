import { Link } from "@via-ds/components";
import { InfoSprinkle } from "@via-ds/components/info-sprinkle";
import { Content } from "@via-ds/components/structure";
import { Disclaimer } from "@via-ds/components/typography";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { DisplayModal } from "components/DisplayModal";
import { costDocumentationUrl } from "constants/externalResources";
import {
  getHoneycombTaskCostUrl,
  getHoneycombVersionCostUrl,
} from "constants/externalResources/honeycomb";
import { Cost } from "gql/generated/types";
import { formatCost } from "utils/numbers";
import styles from "./index.module.css";

interface CostRow {
  category: string;
  cost: number | null | undefined;
  tooltip?: string;
}

type CostFields = Pick<
  Cost,
  | "adjustedEC2Cost"
  | "adjustedEBSStorageCost"
  | "adjustedEBSThroughputCost"
  | "adjustedEngFlowCost"
  | "adjustedS3ArtifactPutCost"
  | "adjustedS3ArtifactStorageCost"
  | "adjustedS3LogPutCost"
  | "adjustedS3LogStorageCost"
  | "total"
>;

interface CostModalProps extends CostFields {
  childPatchesTotalCost?: number | null;
  /** End timestamp used to bound the Honeycomb cost query time range. */
  endTs?: Date;
  onClickHoneycombLink?: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Start timestamp used to bound the Honeycomb cost query time range. */
  startTs?: Date;
  taskId?: string;
  versionId?: string;
}

const columns: ViaColumnDef<CostRow>[] = [
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ getValue, row }) => {
      const category = getValue() as string;
      const { tooltip } = row.original;
      if (!tooltip) {
        return category;
      }
      return (
        <div className={styles.categoryWithTooltip}>
          {category}
          <InfoSprinkle
            align="center"
            aria-label="EngFlow cost details"
            side="top"
          >
            {tooltip}
          </InfoSprinkle>
        </div>
      );
    },
  },
  {
    accessorKey: "cost",
    header: "Cost",
    cell: ({ getValue }) => {
      const cost = getValue() as number | null | undefined;
      return (
        <span className={styles.tabularNum}>
          {cost != null && cost > 0 ? `$${formatCost(cost)}` : "N/A"}
        </span>
      );
    },
  },
];

export const CostModal: React.FC<CostModalProps> = ({
  adjustedEBSStorageCost,
  adjustedEBSThroughputCost,
  adjustedEC2Cost,
  adjustedEngFlowCost,
  adjustedS3ArtifactPutCost,
  adjustedS3ArtifactStorageCost,
  adjustedS3LogPutCost,
  adjustedS3LogStorageCost,
  childPatchesTotalCost,
  endTs,
  onClickHoneycombLink,
  open,
  setOpen,
  startTs,
  taskId,
  total,
  versionId,
}) => {
  const rows: CostRow[] = [
    { category: "Total", cost: total },
    { category: "EC2", cost: adjustedEC2Cost },
    { category: "EBS Throughput", cost: adjustedEBSThroughputCost },
    { category: "EBS Storage", cost: adjustedEBSStorageCost },
    {
      category: "EngFlow",
      cost: adjustedEngFlowCost,
      tooltip:
        "EngFlow remote execution costs are only included for tasks completed after November 24, 2026.",
    },
    { category: "S3 Artifact Put", cost: adjustedS3ArtifactPutCost },
    { category: "S3 Artifact Storage", cost: adjustedS3ArtifactStorageCost },
    { category: "S3 Log Put", cost: adjustedS3LogPutCost },
    { category: "S3 Log Storage", cost: adjustedS3LogStorageCost },
    ...(childPatchesTotalCost != null
      ? [{ category: "Child Patches", cost: childPatchesTotalCost }]
      : []),
  ];

  const table = useTable<CostRow>({
    columns,
    data: rows,
    enableColumnFilters: false,
    enableSorting: false,
  });

  return (
    <DisplayModal
      data-testid="cost-modal"
      isOpen={open}
      onOpenChange={setOpen}
      title="Cost Breakdown"
    >
      <Content>
        <Link
          className={styles.link}
          href={costDocumentationUrl}
          linkStyle="external"
        >
          Evergreen cost documentation
        </Link>
        <ViaBaseTable data-testid="cost-breakdown-table" table={table} />
        {taskId && startTs && endTs && (
          <Link
            className={styles.link}
            data-testid="task-cost-link"
            href={getHoneycombTaskCostUrl(taskId, startTs, endTs)}
            linkStyle="external"
          >
            Cost breakdown in Honeycomb
          </Link>
        )}
        {versionId && startTs && endTs && (
          <Link
            className={styles.link}
            data-testid="version-cost-link"
            href={getHoneycombVersionCostUrl(versionId, startTs, endTs)}
            linkStyle="external"
            onPress={onClickHoneycombLink}
          >
            Cost breakdown in Honeycomb
          </Link>
        )}
        <Disclaimer elementType="p">
          * Costs are calculated using a Finance Team formula with applicable
          discounts applied.
        </Disclaimer>
      </Content>
    </DisplayModal>
  );
};
