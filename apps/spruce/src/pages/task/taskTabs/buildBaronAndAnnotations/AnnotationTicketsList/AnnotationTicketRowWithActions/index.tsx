import { forwardRef } from "react";
import { cx } from "@evg-ui/lib/utils/css";
import AnnotationTicketRow, {
  AnnotationTicketRowProps,
} from "../AnnotationTicketRow";
import { AnnotationTicketAction } from "./AnnotationTicketAction";
import styles from "./index.module.css";

interface AnnotationTicketRowWithActionsProps extends AnnotationTicketRowProps {
  onRemove: (url: string, issueKey: string) => void;
  userCanModify: boolean;
  onMove: (issueKey: string) => void;
  issueString: string;
  isIssue: boolean;
  selected: boolean;
}

const AnnotationTicketRowWithActions = forwardRef<
  HTMLDivElement,
  AnnotationTicketRowWithActionsProps
>(
  (
    {
      isIssue,
      issueString,
      onMove,
      onRemove,
      selected,
      userCanModify,
      ...rest
    },
    ref,
  ) => {
    const { issueKey = "", loading, url = "" } = rest;
    return (
      <div
        ref={ref}
        className={cx(styles.container, selected && styles.selected)}
      >
        <AnnotationTicketRow {...rest} />
        {!loading && (
          <div className={styles.buttonContainer}>
            <AnnotationTicketAction
              aria-label={`Move to ${isIssue ? "suspected issues" : "issues"}`}
              confirmMessage={`Do you want to move this ${issueString} to ${isIssue ? "suspected issues" : "issues"}?`}
              data-testid={`move-btn-${issueKey}`}
              iconGlyph={isIssue ? "ArrowDown" : "ArrowUp"}
              onConfirm={() => {
                onMove(issueKey);
              }}
              userCanModify={userCanModify}
            />
            <AnnotationTicketAction
              aria-label={`Delete ${issueString}`}
              confirmMessage={`Do you want to delete this ${issueString}?`}
              data-testid={`${issueKey}-delete-btn`}
              iconGlyph="Trash"
              onConfirm={() => {
                onRemove(url, issueKey);
              }}
              userCanModify={userCanModify}
            />
          </div>
        )}
      </div>
    );
  },
);

AnnotationTicketRowWithActions.displayName = "AnnotationTicketRowWithActions";

export default AnnotationTicketRowWithActions;
