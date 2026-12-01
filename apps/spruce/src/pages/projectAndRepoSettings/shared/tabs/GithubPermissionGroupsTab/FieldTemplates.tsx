import { Button, Size as ButtonSize } from "@leafygreen-ui/button";
import {
  ArrayFieldItemTemplateProps,
  ArrayFieldTemplateProps,
} from "@rjsf/utils";
import { Body } from "@via-ds/components/typography";
import Trash from "@via-ds/icons/Trash";
import {
  ViaBaseTable,
  ViaColumnDef,
  useTable,
} from "@evg-ui/lib/components/Table";
import { cx } from "@evg-ui/lib/utils/css";
import { PlusButton } from "components/Buttons";
import styles from "./FieldTemplates.module.css";

type ArrayItem = ArrayFieldTemplateProps["items"][number];

export const ArrayFieldTemplate: React.FC<
  Pick<
    ArrayFieldTemplateProps,
    "items" | "onAddClick" | "disabled" | "readonly"
  >
> = ({ disabled, items, onAddClick, readonly }) => {
  const isDisabled = readonly || disabled;
  const table = useTable<ArrayItem>({
    columns,
    data: items,
    defaultColumn: {
      enableColumnFilter: false,
    },
  });

  return (
    <>
      <ViaBaseTable
        className={styles.table}
        data-testid="github-permissions-table"
        emptyComponent={
          <Body className={styles.emptyMessage}>
            No permission groups added yet.
          </Body>
        }
        table={table}
      />
      <div className={styles.buttonWrapper}>
        <PlusButton
          data-testid="add-permission-button"
          disabled={isDisabled}
          onClick={onAddClick}
          size={ButtonSize.Small}
        >
          Add permission
        </PlusButton>
      </div>
    </>
  );
};

const columns: ViaColumnDef<ArrayItem>[] = [
  {
    id: "fields",
    header: () => (
      <>
        <span className={styles.headerLabel}>Permission Type</span>
        <span className={cx(styles.headerLabel, styles.columnOffset)}>
          Permission Value
        </span>
      </>
    ),
    cell: ({ row }) => row.original as ArrayItem,
  },
];

export const ArrayFieldItemTemplate: React.FC<ArrayFieldItemTemplateProps> = ({
  buttonsProps,
  children,
  disabled,
  readonly,
}) => (
  <div className={styles.arrayItem}>
    {children}
    {buttonsProps.hasRemove && (
      <Button
        data-testid="delete-permission-button"
        disabled={disabled || readonly}
        leftGlyph={<Trash />}
        onClick={buttonsProps.onRemoveItem}
      />
    )}
  </div>
);
