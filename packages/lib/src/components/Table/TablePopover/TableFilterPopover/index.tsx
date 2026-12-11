import { Button } from "@via-ds/components/button";
import { Popover, PopoverRoot } from "@via-ds/components/popover";
import { Body } from "@via-ds/components/typography";
import Filter from "@via-ds/icons/Filter";
import { PopoverContainer } from "../../../styles/Popover";
import { TreeDataEntry, TreeSelect } from "../../../TreeSelect";
import styles from "../constants.module.css";

interface TableFilterPopoverProps {
  "data-testid"?: string;
  onConfirm: (filters: string[]) => void;
  options: TreeDataEntry[];
  value: string[];
}

const TableFilterPopover: React.FC<TableFilterPopoverProps> = ({
  "data-testid": dataTestId,
  onConfirm,
  options,
  value,
}) => {
  const hasFilters = value.length > 0;

  return (
    <PopoverRoot isDismissable isNonModal triggerType="dialog">
      <Button
        aria-label="Table Filter Popover Icon"
        data-highlighted={hasFilters}
        data-testid={dataTestId}
        size="small"
        variant="tertiary"
      >
        <Filter
          className={hasFilters ? styles.activeIcon : styles.inactiveIcon}
        />
      </Button>
      <Popover>
        <PopoverContainer data-testid={`${dataTestId}-wrapper`}>
          {options.length > 0 ? (
            <TreeSelect onChange={onConfirm} state={value} tData={options} />
          ) : (
            <Body>No filters available.</Body>
          )}
        </PopoverContainer>
      </Popover>
    </PopoverRoot>
  );
};

export default TableFilterPopover;
