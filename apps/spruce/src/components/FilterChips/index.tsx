import { Button } from "@via-ds/components/button";
import { FilterChipType } from "./FilterChip";
import { FilterChipGroup } from "./FilterChipGroup";
import styles from "./index.module.css";
import { SeeMoreModal } from "./SeeMoreModal";
import useFilterChipQueryParams from "./useFilterChipQueryParams";

const maxChipLength = 25;

interface FilterChipsProps {
  chips: FilterChipType[];
  onRemove?: (chip: FilterChipType) => void;
  onClearAll?: () => void;
  showValueOnly?: boolean;
  truncateChipLength?: number;
}
const FilterChips: React.FC<FilterChipsProps> = ({
  chips,
  onClearAll = () => {},
  onRemove = () => {},
  showValueOnly = false,
  truncateChipLength = maxChipLength,
}) => {
  const visibleChips = chips.slice(0, 8);
  const notVisibleCount = chips.length - visibleChips.length;
  return (
    <div className={styles.container}>
      {visibleChips.length > 0 && (
        <FilterChipGroup
          chips={visibleChips}
          onRemove={onRemove}
          showValueOnly={showValueOnly}
          truncateChipLength={truncateChipLength}
        />
      )}
      {notVisibleCount > 0 && (
        <SeeMoreModal
          chips={chips}
          notVisibleCount={notVisibleCount}
          onClearAll={onClearAll}
          onRemoveChip={onRemove}
          showValueOnly={showValueOnly}
          truncateChipLength={truncateChipLength}
        />
      )}
      {chips.length > 0 && (
        <Button data-testid="clear-filters" onPress={onClearAll} size="small">
          Clear all
        </Button>
      )}
    </div>
  );
};

export default FilterChips;
export { useFilterChipQueryParams };
