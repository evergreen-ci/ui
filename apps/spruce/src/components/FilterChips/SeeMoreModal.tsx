import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { ChipGroup } from "@via-ds/components/chip";
import { Content } from "@via-ds/components/structure";
import { DisplayModal } from "components/DisplayModal";
import FilterChip, { FilterChipType, getKeyedFilterChips } from "./FilterChip";
import styles from "./SeeMoreModal.module.css";

interface SeeMoreModalContentProps {
  chips: FilterChipType[];
  onRemoveChip: (chip: FilterChipType) => void;
  onClearAll: () => void;
  showValueOnly: boolean;
  truncateChipLength: number;
}

interface SeeMoreModalProps extends SeeMoreModalContentProps {
  defaultOpen?: boolean;
  notVisibleCount: number;
}

export const SeeMoreModal: React.FC<SeeMoreModalProps> = ({
  defaultOpen = false,
  notVisibleCount,
  ...contentProps
}) => {
  const [open, setOpen] = useState(defaultOpen);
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
        <SeeMoreContent {...contentProps} />
      </DisplayModal>
    </>
  );
};

const SeeMoreContent: React.FC<SeeMoreModalContentProps> = ({
  chips,
  onClearAll,
  onRemoveChip,
  showValueOnly,
  truncateChipLength,
}) => {
  const keyedChips = getKeyedFilterChips(chips);
  return (
    <Content className={styles.content}>
      <ChipGroup
        aria-label="Applied filters"
        className={styles.chipContainer}
        onRemove={(keys) => {
          keyedChips.forEach(({ chip, id }) => {
            if (keys.has(id)) onRemoveChip(chip);
          });
        }}
        size="medium"
      >
        {keyedChips.map(({ chip, id }) => (
          <FilterChip
            key={id}
            chip={chip}
            id={id}
            showValueOnly={showValueOnly}
            truncateChipLength={truncateChipLength}
          />
        ))}
      </ChipGroup>
      <Button onPress={onClearAll} size="small">
        Clear all
      </Button>
    </Content>
  );
};
