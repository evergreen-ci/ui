import { useId, useRef, useState } from "react";
import { Button } from "@via-ds/components/button";
import {
  Popover,
  PopoverFrame,
  PopoverFrameVariant,
  PopoverRoot,
} from "@via-ds/components/popover";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Body } from "@via-ds/components/typography";
import { useOnClickOutside } from "../../hooks/useOnClickOutside";
import { Icon } from "../Icon";
import styles from "./index.module.css";

interface IconWithTooltipProps extends React.ComponentProps<typeof Icon> {
  ["data-testid"]?: string;
  pressLabel?: string;
}

const IconWithTooltip: React.FC<IconWithTooltipProps> = ({
  children,
  "data-testid": dataTestId,
  pressLabel,
  ...rest
}) => {
  if (pressLabel) {
    return (
      <PressableHint
        data-testid={dataTestId}
        icon={<Icon {...rest} aria-hidden />}
        label={pressLabel}
      >
        {children}
      </PressableHint>
    );
  }

  return (
    <HoverHint
      trigger={
        <span className={styles.iconWrapper} data-testid={dataTestId}>
          <Icon {...rest} />
        </span>
      }
    >
      {children}
    </HoverHint>
  );
};

interface HoverHintProps {
  children: React.ReactNode;
  isDisabled?: boolean;
  trigger: React.ReactElement;
}

const HoverHint: React.FC<HoverHintProps> = ({
  children,
  isDisabled,
  trigger,
}) => (
  <TooltipRoot align="center" isDisabled={isDisabled} side="top">
    <TooltipTrigger>{trigger}</TooltipTrigger>
    <Tooltip>{children}</Tooltip>
  </TooltipRoot>
);

interface PressableHintProps {
  children: React.ReactNode;
  "data-testid"?: string;
  icon: React.ReactElement;
  label: string;
}

const PressableHint: React.FC<PressableHintProps> = ({
  children,
  "data-testid": dataTestId,
  icon,
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const descriptionId = useId();
  const arrowRef = useRef<SVGSVGElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useOnClickOutside([triggerRef, popoverRef], () => setIsOpen(false));

  return (
    <PopoverRoot
      align="center"
      arrowRef={arrowRef}
      isNonModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      side="top"
      triggerType="dialog"
    >
      <HoverHint
        isDisabled={isOpen}
        trigger={
          <Button
            ref={triggerRef}
            aria-describedby={isOpen ? descriptionId : undefined}
            aria-label={label}
            data-testid={dataTestId}
            onKeyDown={(event) => {
              if (isOpen && event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setIsOpen(false);
              }
            }}
            size="small"
            variant="tertiary"
          >
            {icon}
          </Button>
        }
      >
        {children}
      </HoverHint>
      <Popover ref={popoverRef}>
        <PopoverFrame
          className={styles.help}
          hasArrow
          variant={PopoverFrameVariant.Inverse}
        >
          <div aria-label={label} role="dialog">
            <Body id={descriptionId}>{children}</Body>
          </div>
        </PopoverFrame>
      </Popover>
    </PopoverRoot>
  );
};

export default IconWithTooltip;
