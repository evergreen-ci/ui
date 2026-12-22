import { useMemo, useState } from "react";
import { Body } from "@via-ds/components/typography";
import { WordBreak } from "@evg-ui/lib/components/styles";
import { cx } from "@evg-ui/lib/utils/css";
import { useSpruceConfig } from "hooks";
import { jiraLinkify } from "utils/string";
import styles from "./CommitDescription.module.css";

const DEFAULT_MAX_CHAR = 250;

interface CommitDescriptionProps {
  author?: string;
  className?: string;
  inline?: boolean;
  lineClamp?: 2 | 3;
  maxLength?: number;
  message: string;
  onJiraLinkClick?: () => void;
  onToggle?: (expanded: boolean) => void;
  title?: string;
}

export const CommitDescription: React.FC<CommitDescriptionProps> = ({
  author,
  className,
  inline = false,
  lineClamp,
  maxLength = DEFAULT_MAX_CHAR,
  message,
  onJiraLinkClick,
  onToggle,
  title,
}) => {
  const spruceConfig = useSpruceConfig();
  const jiraHost = spruceConfig?.jira?.host ?? "";

  const shouldTruncate = message.length > maxLength;
  const [showDescription, setShowDescription] = useState(!shouldTruncate);

  const displayMessage = showDescription
    ? message
    : message.substring(0, maxLength).concat("…");

  const linkedMessage = useMemo(
    () => jiraLinkify(displayMessage, jiraHost, onJiraLinkClick),
    [displayMessage, jiraHost, onJiraLinkClick],
  );

  const toggleText = showDescription ? "Show less" : "Show more";

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const toggleTo = !showDescription;
    setShowDescription(toggleTo);
    onToggle?.(toggleTo);
  };

  const Wrapper = inline ? Body : "div";

  return (
    <Wrapper
      className={cx(
        className,
        !inline && styles.bottomLabel,
        lineClamp && styles.clamped,
      )}
      data-line-clamp={lineClamp}
      title={title}
    >
      {author ? <b className={styles.author}>{author} &middot; </b> : null}
      <WordBreak>
        {linkedMessage}
        {shouldTruncate ? (
          <button
            className={styles.toggleButton}
            onClick={handleToggle}
            type="button"
          >
            {toggleText}
          </button>
        ) : null}
      </WordBreak>
    </Wrapper>
  );
};
