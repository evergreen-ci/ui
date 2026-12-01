import { forwardRef } from "react";
import styled from "@emotion/styled";
import { palette } from "@leafygreen-ui/palette";
import { size } from "@evg-ui/lib/constants/tokens";
import AnnotationTicketRow, {
  AnnotationTicketRowProps,
} from "../AnnotationTicketRow";
import { AnnotationTicketAction } from "./AnnotationTicketAction";

const { gray } = palette;
interface AnnotationTicketRowWithActionsProps extends AnnotationTicketRowProps {
  onRemove: (issueKey: string, url: string) => void;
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
      <Container ref={ref} selected={selected}>
        <AnnotationTicketRow {...rest} />
        {!loading && (
          <ButtonContainer>
            <AnnotationTicketAction
              confirmMessage={`Do you want to move this ${issueString} to ${isIssue ? "suspected issues" : "issues"}?`}
              data-testid={`move-btn-${issueKey}`}
              iconGlyph={isIssue ? "ArrowDown" : "ArrowUp"}
              onConfirm={() => {
                onMove(issueKey);
              }}
              userCanModify={userCanModify}
            />
            <AnnotationTicketAction
              confirmMessage={`Do you want to delete this ${issueString}?`}
              data-testid={`${issueKey}-delete-btn`}
              iconGlyph="Trash"
              onConfirm={() => {
                onRemove(issueKey, url);
              }}
              userCanModify={userCanModify}
            />
          </ButtonContainer>
        )}
      </Container>
    );
  },
);

const ButtonContainer = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${size.xs};
`;

const Container = styled.div`
  display: flex;
  justify-content: space-between;
  padding: ${size.xs};
  ${({ selected }: { selected?: boolean }) =>
    selected && `background-color: ${gray.light2};`}
`;

AnnotationTicketRowWithActions.displayName = "AnnotationTicketRowWithActions";

export default AnnotationTicketRowWithActions;
