import { useState } from "react";
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
  DisclosureTrigger,
} from "@via-ds/components/disclosure";
import { cx } from "../../utils/css";
import styles from "./index.module.css";

export enum AccordionCaretAlign {
  Start = "start",
  Center = "center",
  End = "end",
}

export enum AccordionCaretPosition {
  Start = "start",
  End = "end",
}

interface AccordionBaseProps {
  caretAlign?: AccordionCaretAlign;
  caretPosition?: AccordionCaretPosition;
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
  "data-testid"?: string;
  defaultOpen?: boolean;
  disableAnimations?: boolean;
  headerActions?: React.ReactNode;
  headerElementType?: React.ComponentProps<
    typeof DisclosureHeader
  >["elementType"];
  headerTextStyle?: React.ComponentProps<typeof DisclosureHeader>["textStyle"];
  onToggle?: (s: { isVisible: boolean }) => void;
  open?: boolean;
  subtitle?: React.ReactNode;
  toggledTitle?: React.ReactNode;
  triggerClassName?: string;
  useIndent?: boolean;
}

type AccordionProps = AccordionBaseProps &
  (
    | { title: React.ReactNode; triggerLabel?: string }
    | { title?: never; triggerLabel: string }
  );

const Accordion: React.FC<AccordionProps> = ({
  caretAlign = AccordionCaretAlign.Center,
  caretPosition = AccordionCaretPosition.Start,
  children,
  className,
  compact = false,
  "data-testid": dataTestId,
  defaultOpen = false,
  disableAnimations = true,
  headerActions,
  headerElementType = "div",
  headerTextStyle,
  onToggle,
  open,
  subtitle,
  title,
  toggledTitle,
  triggerClassName,
  triggerLabel,
  useIndent = true,
}) => {
  const [expanded, setExpanded] = useState(defaultOpen);
  const isExpanded = open ?? expanded;
  const titleToShow = toggledTitle && isExpanded ? toggledTitle : title;
  const isCaretAtStart = caretPosition === AccordionCaretPosition.Start;

  return (
    <Disclosure
      className={cx(styles.disclosure, className)}
      data-testid={dataTestId}
      isExpanded={isExpanded}
      onExpandedChange={(isVisible) => {
        if (open === undefined) setExpanded(isVisible);
        onToggle?.({ isVisible });
      }}
    >
      <DisclosureHeader
        className={styles.header}
        data-testid="accordion-toggle"
        elementType={headerElementType}
        textStyle={headerTextStyle ?? (compact ? "heading6" : undefined)}
      >
        <DisclosureTrigger
          aria-label={triggerLabel}
          className={cx(
            styles.trigger,
            !isCaretAtStart && styles.triggerEnd,
            compact && styles.compactTrigger,
            triggerClassName,
          )}
          data-testid="accordion-trigger"
          style={{ alignItems: caretAlign }}
        >
          {titleToShow != null && <span slot="title">{titleToShow}</span>}
        </DisclosureTrigger>
        {headerActions && (
          <div
            className={titleToShow == null ? styles.flexibleActions : undefined}
          >
            {headerActions}
          </div>
        )}
      </DisclosureHeader>
      {subtitle && (
        <div className={cx(isCaretAtStart && styles.subtitleIndented)}>
          {subtitle}
        </div>
      )}
      <DisclosurePanel
        className={cx(styles.panel, disableAnimations && styles.staticPanel)}
        data-testid="accordion-collapse-container"
      >
        <div className={cx(useIndent && styles.contentsIndented)}>
          {children}
        </div>
      </DisclosurePanel>
    </Disclosure>
  );
};

export default Accordion;
