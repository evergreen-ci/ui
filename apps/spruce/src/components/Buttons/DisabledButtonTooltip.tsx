import { useId } from "react";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import styles from "./DisabledButtonTooltip.module.css";

interface DisabledButtonTooltipProps {
  children: React.ReactElement;
  isDisabled: boolean;
  reason: string;
}

/**
 * Shows why a button is disabled. Via buttons use native `disabled`, so they
 * can't take hover or focus; a wrapper takes them instead and, while disabled,
 * is a tab stop that describes the reason to screen readers.
 * shortcut: Via treats tooltips on disabled buttons as an anti-pattern; swap
 * this component out once the team settles on a replacement.
 * @param props - React component props
 * @param props.children - The button to explain
 * @param props.isDisabled - Whether the button is disabled
 * @param props.reason - Why the button is disabled
 * @returns The button wrapped in a tooltip trigger
 */
export const DisabledButtonTooltip: React.FC<DisabledButtonTooltipProps> = ({
  children,
  isDisabled,
  reason,
}) => {
  const reasonId = useId();
  return (
    <TooltipRoot isDisabled={!isDisabled}>
      <TooltipTrigger>
        <span
          aria-describedby={isDisabled ? reasonId : undefined}
          className={styles.trigger}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The disabled button can't take focus, so the wrapper does.
          tabIndex={isDisabled ? 0 : undefined}
        >
          {children}
          {isDisabled && (
            <span hidden id={reasonId}>
              {reason}
            </span>
          )}
        </span>
      </TooltipTrigger>
      <Tooltip>{reason}</Tooltip>
    </TooltipRoot>
  );
};
