import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { ChipGroup } from "@via-ds/components/chip";
import { Content } from "@via-ds/components/structure";
import { DisplayModal } from "components/DisplayModal";
import FilterChip, { FilterChipType, filterChipId } from "./FilterChip";
import styles from "./SeeMoreModal.module.css";

interface SeeMoreModalProps {
  chips: FilterChipType[];
  notVisibleCount: number;
  onRemoveChip: (chip: FilterChipType) => void;
  onClearAll: () => void;
  showValueOnly: boolean;
  truncateChipLength: number;
}
export const SeeMoreModal: React.FC<SeeMoreModalProps> = ({
  chips,
  notVisibleCount,
  onClearAll,
  onRemoveChip,
  showValueOnly,
  truncateChipLength,
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        aria-expanded={open}
        aria-haspopup="dialog"
        onPress={() => setOpen(true)}
        size="small"
        variant="tertiary"
      >
        see {notVisibleCount} more
      </Button>
      <DisplayModal
        data-testid="see-more-modal"
        isOpen={open}
        onOpenChange={setOpen}
        size="large"
        title="Applied Filters"
      >
        <Content className={styles.content} isScrollable>
          <ChipGroup
            aria-label="Applied filters"
            className={styles.chipContainer}
            onRemove={(keys) => {
              chips.forEach((chip, index) => {
                if (keys.has(filterChipId(chips, index))) onRemoveChip(chip);
              });
            }}
            size="medium"
          >
            {chips.map((chip, index) => (
              <FilterChip
                key={filterChipId(chips, index)}
                chip={chip}
                id={filterChipId(chips, index)}
                showValueOnly={showValueOnly}
                truncateChipLength={truncateChipLength}
              />
            ))}
          </ChipGroup>
          <Button
            className={styles.clearButton}
            onPress={onClearAll}
            size="small"
          >
            Clear all
          </Button>
        </Content>
      </DisplayModal>
    </>
  );
};
