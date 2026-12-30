import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Content } from "@via-ds/components/structure";
import { DisplayModal } from "components/DisplayModal";
import { FilterChipType } from "./FilterChip";
import { FilterChipGroup } from "./FilterChipGroup";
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
        autoFocusTitle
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
}) => (
  <Content className={styles.content}>
    <FilterChipGroup
      chips={chips}
      className={styles.chipContainer}
      onRemove={onRemoveChip}
      showValueOnly={showValueOnly}
      truncateChipLength={truncateChipLength}
    />
    <Button onPress={onClearAll} size="small">
      Clear all
    </Button>
  </Content>
);
