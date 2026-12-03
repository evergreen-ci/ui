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
      <PlusButton
        data-testid="add-permission-button"
        disabled={isDisabled}
        onClick={onAddClick}
        size={ButtonSize.Small}
      >
        Add permission
      </PlusButton>
    </>
  );
};

const columns: ViaColumnDef<ArrayItem>[] = [
  {
    id: "fields",
    header: () => (
      <div className={styles.headerLabels}>
        <span>Permission Type</span>
        <span>Permission Value</span>
      </div>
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
