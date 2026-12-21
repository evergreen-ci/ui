import { useId } from "react";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import styles from "./index.module.css";

interface DisabledButtonTooltipProps {
  children: React.ReactElement;
  isDisabled: boolean;
  reason: string;
}

/**
 * Explains why a button is disabled. Via buttons use native `disabled` and
 * can't take hover or focus, so a wrapper takes them while the button is
 * disabled and exposes the reason as its accessible description.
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
