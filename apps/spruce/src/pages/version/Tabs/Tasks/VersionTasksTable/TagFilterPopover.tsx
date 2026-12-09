import { useEffect, useRef, useState } from "react";
import { Button } from "@via-ds/components/button";
import { Chip, ChipGroup, TruncationLocation } from "@via-ds/components/chip";
import { Popover, PopoverRoot } from "@via-ds/components/popover";
import { TextArea } from "@via-ds/components/text-area";
import Tag from "@via-ds/icons/Tag";
import { PopoverContainer } from "@evg-ui/lib/components/styles/Popover";
import { useOnClickOutside } from "@evg-ui/lib/hooks";
import styles from "./styles.module.css";

interface TagFilterPopoverProps {
  kind: "task" | "variant";
  onConfirm: (tags: string[]) => void;
  value: string[];
}

const CHIP_CHARACTER_LIMIT = 30;

export const TagFilterPopover: React.FC<TagFilterPopoverProps> = ({
  kind,
  onConfirm,
  value,
}) => {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [inputRef, setInputRef] = useState<HTMLTextAreaElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const label = kind === "task" ? "Task tag" : "Variant tag";
  const testId = `${kind}-tag-filter`;

  useOnClickOutside([buttonRef, popoverRef], () => setOpen(false));

  useEffect(() => {
    inputRef?.focus();
    inputRef?.select();
  }, [inputRef]);

  return (
    <span className={styles.filterWrapper}>
      <PopoverRoot
        isNonModal
        isOpen={open}
        onOpenChange={(isOpen) => {
          setInput("");
          setOpen(isOpen);
        }}
        triggerType="dialog"
      >
        <Button
          ref={buttonRef}
          aria-label={`Filter by ${label.toLowerCase()}`}
          data-testid={testId}
          size="small"
          variant="tertiary"
        >
          <Tag
            className={value.length ? styles.activeIcon : styles.inactiveIcon}
          />
        </Button>
        <Popover>
          <PopoverContainer
            ref={popoverRef}
            className={styles.popover}
            data-testid={`${testId}-wrapper`}
          >
            {value.length > 0 && (
              <ChipGroup
                aria-label={`Selected ${label.toLowerCase()}s`}
                onRemove={(keys) =>
                  onConfirm(value.filter((tag) => !keys.has(tag)))
                }
              >
                {value.map((tag) => (
                  <Chip
                    key={tag}
                    chipCharacterLimit={CHIP_CHARACTER_LIMIT}
                    chipTruncationLocation={TruncationLocation.Middle}
                    data-testid={`${testId}-chip`}
                    id={tag}
                  >
                    {tag}
                  </Chip>
                ))}
              </ChipGroup>
            )}
            <TextArea
              ref={setInputRef}
              className={styles.input}
              data-testid={`${testId}-input-filter`}
              description="Press enter to submit."
              label={label}
              onChange={setInput}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  const tag = input.trim();
                  if (tag && !value.includes(tag)) {
                    onConfirm([...value, tag]);
                  }
                  setInput("");
                }
              }}
              placeholder="Enter a tag"
              value={input}
            />
          </PopoverContainer>
        </Popover>
      </PopoverRoot>
    </span>
  );
};
