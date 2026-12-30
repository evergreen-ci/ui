import { ChipGroup } from "@via-ds/components/chip";
import FilterChip, { FilterChipType } from "./FilterChip";

interface FilterChipGroupProps {
  chips: FilterChipType[];
  className?: string;
  onRemove: (chip: FilterChipType) => void;
  showValueOnly: boolean;
  truncateChipLength: number;
}

export const FilterChipGroup: React.FC<FilterChipGroupProps> = ({
  chips,
  className,
  onRemove,
  showValueOnly,
  truncateChipLength,
}) => {
  const keyedChips = getKeyedFilterChips(chips);

  return (
    <ChipGroup
      aria-label="Applied filters"
      className={className}
      onRemove={(removedKeys) => {
        for (const { chip, id } of keyedChips) {
          if (removedKeys.has(id)) onRemove(chip);
        }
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
  );
};

const getKeyedFilterChips = (chips: FilterChipType[]) => {
  const occurrences = new Map<string, number>();
  return chips.map((chip) => {
    const identity = JSON.stringify([chip.key, chip.value]);
    const occurrence = occurrences.get(identity) ?? 0;
    occurrences.set(identity, occurrence + 1);
    const id = encodeURIComponent(
      JSON.stringify([chip.key, chip.value, occurrence]),
    );
    return { chip, id };
  });
};
