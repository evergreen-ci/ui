import {
  ArrayFieldItemTemplateProps,
  ArrayFieldTemplateProps,
} from "@rjsf/utils";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { cx } from "@evg-ui/lib/utils/css";
import styles from "./FieldTemplates.module.css";

type ArrayItem = ArrayFieldTemplateProps["items"][number];

export const ArrayFieldTemplate: React.FC<
  Pick<ArrayFieldTemplateProps, "items">
> = ({ items }) => {
  const table = useTable<ArrayItem>({
    columns,
    data: items,
    defaultColumn: {
      enableColumnFilter: false,
    },
  });
  return (
    <ViaBaseTable
      className={styles.table}
      data-testid="github-token-permissions-restrictions-table"
      table={table}
    />
  );
};

const columns: ViaColumnDef<ArrayItem>[] = [
  {
    id: "fields",
    header: () => (
      <>
        <span className={styles.headerLabel}>Requester Type</span>
        <span className={cx(styles.headerLabel, styles.columnOffset)}>
          Permission Group
        </span>
      </>
    ),
    cell: ({ row }) => row.original as ArrayItem,
  },
];

export const ArrayFieldItemTemplate: React.FC<ArrayFieldItemTemplateProps> = ({
  children,
}) => children;
