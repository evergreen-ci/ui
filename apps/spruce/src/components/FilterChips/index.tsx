import { Button } from "@via-ds/components/button";
import { ChipGroup } from "@via-ds/components/chip";
import FilterChip, { FilterChipType, filterChipId } from "./FilterChip";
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
  const handleOnRemove = (chip: FilterChipType) => {
    onRemove(chip);
  };
  const handleClearAll = () => {
    onClearAll();
  };
  const visibleChips = chips.slice(0, 8);
  const notVisibleCount = chips.slice(8, chips.length).length;
  return (
    <div className={styles.container}>
      {visibleChips.length > 0 && (
        <ChipGroup
          aria-label="Applied filters"
          onRemove={(keys) => {
            visibleChips.forEach((chip, index) => {
              if (keys.has(filterChipId(visibleChips, index))) {
                handleOnRemove(chip);
              }
            });
          }}
          size="medium"
        >
          {visibleChips.map((chip, index) => (
            <FilterChip
              key={filterChipId(visibleChips, index)}
              chip={chip}
              id={filterChipId(visibleChips, index)}
              showValueOnly={showValueOnly}
              truncateChipLength={truncateChipLength}
            />
          ))}
        </ChipGroup>
      )}
      {chips.length > 8 && (
        <SeeMoreModal
          chips={chips}
          notVisibleCount={notVisibleCount}
          onClearAll={handleClearAll}
          onRemoveChip={handleOnRemove}
          showValueOnly={showValueOnly}
          truncateChipLength={truncateChipLength}
        />
      )}
      {chips.length > 0 && (
        <Button
          data-testid="clear-filters"
          onPress={handleClearAll}
          size="small"
        >
          Clear all
        </Button>
      )}
    </div>
  );
};

export default FilterChips;
export { useFilterChipQueryParams };
