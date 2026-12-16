import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { cx } from "../../utils/css";
import { Icon } from "../Icon";
import styles from "./index.module.css";

export enum AccordionCaretAlign {
  Start = "start",
  Center = "center",
  End = "end",
}

export enum AccordionCaretIcon {
  Caret = "Caret",
  Chevron = "Chevron",
}

export enum AccordionCaretPosition {
  Start = "start",
  End = "end",
}

interface AccordionProps {
  caretAlign?: AccordionCaretAlign;
  caretIcon?: AccordionCaretIcon;
  caretPosition?: AccordionCaretPosition;
  children: React.ReactNode;
  className?: string;
  "data-testid"?: string;
  defaultOpen?: boolean;
  disableAnimations?: boolean;
  onToggle?: (s: { isVisible: boolean }) => void;
  open?: boolean;
  subtitle?: React.ReactNode;
  title: React.ReactNode;
  titleTag?: React.FC;
  toggledTitle?: React.ReactNode;
  useIndent?: boolean;
}

const Accordion: React.FC<AccordionProps> = ({
  caretAlign = AccordionCaretAlign.Center,
  caretIcon = AccordionCaretIcon.Chevron,
  caretPosition = AccordionCaretPosition.Start,
  children,
  className,
  "data-testid": dataTestId,
  defaultOpen = false,
  disableAnimations = true,
  onToggle = () => {},
  open,
  subtitle,
  title,
  titleTag,
  toggledTitle,
  useIndent = true,
}) => {
  const isControlled = open !== undefined;

  const [uncontrolledAccordionOpen, setUncontrolledAccordionOpen] =
    useState(defaultOpen);

  // When controlled, use the open prop. Otherwise, use the uncontrolled state.
  const accordionOpen = isControlled ? open : uncontrolledAccordionOpen;
  const setAccordionOpen = isControlled
    ? () => {}
    : setUncontrolledAccordionOpen;

  const TitleTag = titleTag ?? "span";
  const titleToShow = toggledTitle && accordionOpen ? toggledTitle : title;
  const titleComp = <TitleTag>{titleToShow}</TitleTag>;

  const isCaretAtStart = caretPosition === AccordionCaretPosition.Start;

  const toggleAccordionHandler = () => {
    onToggle({ isVisible: !accordionOpen });
    setAccordionOpen(!accordionOpen);
  };

  const caret = (
    <Button
      aria-expanded={accordionOpen}
      aria-label="Accordion icon"
      className={styles.caret}
      onPress={toggleAccordionHandler}
      size="small"
      style={{ alignSelf: caretAlign }}
      variant="tertiary"
    >
      <Icon
        className={cx(styles.icon, accordionOpen && styles.iconOpen)}
        glyph={`${caretIcon}Right`}
      />
    </Button>
  );

  return (
    <div className={className} data-testid={dataTestId}>
      <div
        className={styles.toggle}
        data-testid="accordion-toggle"
        onClick={toggleAccordionHandler}
        role="presentation"
      >
        {isCaretAtStart && caret}
        {titleComp}
        {!isCaretAtStart && caret}
      </div>
      {subtitle && (
        <div className={cx(isCaretAtStart && styles.subtitleIndented)}>
          {subtitle}
        </div>
      )}
      <div
        aria-expanded={accordionOpen}
        className={cx(
          styles.collapseContainer,
          !accordionOpen && styles.collapseContainerHidden,
          !disableAnimations && styles.collapseContainerAnimated,
        )}
        data-testid="accordion-collapse-container"
      >
        <div
          className={cx(styles.contents, useIndent && styles.contentsIndented)}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default Accordion;
