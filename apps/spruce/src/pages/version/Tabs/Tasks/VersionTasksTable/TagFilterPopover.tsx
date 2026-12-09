import { useEffect, useRef, useState } from "react";
import { Button } from "@via-ds/components/button";
import { Popover, PopoverRoot } from "@via-ds/components/popover";
import { TextField } from "@via-ds/components/text-field";
import Tag from "@via-ds/icons/Tag";
import { PopoverContainer } from "@evg-ui/lib/components/styles/Popover";
import { useOnClickOutside } from "@evg-ui/lib/hooks";
import styles from "./styles.module.css";

interface TagFilterPopoverProps {
  kind: "task" | "variant";
  onConfirm: (tag: string) => void;
  value: string;
}

export const TagFilterPopover: React.FC<TagFilterPopoverProps> = ({
  kind,
  onConfirm,
  value,
}) => {
  const [input, setInput] = useState(value);
  const [open, setOpen] = useState(false);
  const [inputRef, setInputRef] = useState<HTMLInputElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const label = kind === "task" ? "Task tag" : "Variant tag";
  const testId = `${kind}-tag-filter`;
  const hasMultipleTags = input !== value && input.includes(",");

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
          setInput(value);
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
          <Tag className={value ? styles.activeIcon : styles.inactiveIcon} />
        </Button>
        <Popover>
          <PopoverContainer ref={popoverRef} data-testid={`${testId}-wrapper`}>
            <TextField
              ref={setInputRef}
              aria-label={label}
              className={styles.input}
              data-testid={`${testId}-input-filter`}
              description="Enter one exact tag. Press enter to filter."
              errorMessage="Enter only one tag."
              isInvalid={hasMultipleTags}
              onChange={setInput}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !hasMultipleTags) {
                  event.preventDefault();
                  if (input !== value) {
                    onConfirm(input);
                  }
                  setOpen(false);
                }
              }}
              placeholder={label}
              value={input}
            >
              <Tag slot="leading" />
            </TextField>
          </PopoverContainer>
        </Popover>
      </PopoverRoot>
    </span>
  );
};
