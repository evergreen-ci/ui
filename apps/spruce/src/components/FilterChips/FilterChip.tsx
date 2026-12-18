import { Chip, ChipVariant, TruncationLocation } from "@via-ds/components/chip";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Icon, type IconProps } from "@evg-ui/lib/components/Icon";
import styles from "./index.module.css";

interface FilterChipType {
  key: string;
  glyph?: IconProps["glyph"];
  title?: string;
  value: string;
}
interface FilterChipProps {
  chip: FilterChipType;
  id: string;
  showValueOnly: boolean;
  truncateChipLength: number;
}

const FilterChip: React.FC<FilterChipProps> = ({
  chip,
  id,
  showValueOnly,
  truncateChipLength,
}) => {
  const label = showValueOnly ? chip.value : `${chip.title}: ${chip.value}`;
  const truncateComposedLabel = chip.glyph && label.length > truncateChipLength;
  const half = Math.max(0, truncateChipLength - 3) / 2;
  const shortLabel = `${label.substring(0, half).trim()}…${label
    .substring(label.length - half)
    .trim()}`;

  return (
    <Chip
      chipCharacterLimit={truncateChipLength}
      chipTruncationLocation={TruncationLocation.Middle}
      className={styles.chip}
      data-testid="filter-chip"
      id={id}
      textValue={label}
      variant={ChipVariant.Gray}
    >
      {chip.glyph ? (
        <>
          <Icon aria-hidden="true" glyph={chip.glyph} slot="icon" />
          {truncateComposedLabel ? (
            <TooltipRoot align="center" side="bottom">
              <TooltipTrigger>
                <span
                  aria-label={label}
                  className={styles.label}
                  role="group"
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Focus reveals the full chip label.
                  tabIndex={0}
                >
                  {shortLabel}
                </span>
              </TooltipTrigger>
              <Tooltip>{label}</Tooltip>
            </TooltipRoot>
          ) : (
            label
          )}
        </>
      ) : (
        label
      )}
    </Chip>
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

export default FilterChip;
export type { FilterChipType };
export { getKeyedFilterChips };
