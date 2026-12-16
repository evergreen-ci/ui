import { useEffect, useMemo, useRef, useState } from "react";
import styled from "@emotion/styled";
import { Button, Variant } from "@leafygreen-ui/button";
import { IconButton } from "@leafygreen-ui/icon-button";
import { palette } from "@leafygreen-ui/palette";
import {
  SegmentedControlOption as Option,
  SegmentedControl,
} from "@leafygreen-ui/segmented-control";
import { TextInput } from "@leafygreen-ui/text-input";
import { Toggle } from "@leafygreen-ui/toggle";
import { Body, BodyProps } from "@leafygreen-ui/typography";
import Edit from "@via-ds/icons/Edit";
import X from "@via-ds/icons/X";
import Accordion, {
  AccordionCaretAlign,
} from "@evg-ui/lib/components/Accordion";
import IconWithTooltip from "@evg-ui/lib/components/IconWithTooltip";
import { size } from "@evg-ui/lib/constants/tokens";
import { useLogWindowAnalytics } from "analytics";
import { CaseSensitivity, MatchType } from "constants/enums";
import { Filter } from "types/logs";
import { getRegexpError, validateRegexp } from "utils/validators";
import styles from "./FilterGroup.module.css";

const { gray, red } = palette;

interface FilterGroupProps {
  filter: Filter;
  deleteFilter: (filter: string) => void;
  editFilter: (
    fieldName: keyof Filter,
    fieldValue: MatchType | CaseSensitivity | boolean | string,
    filter: Filter,
  ) => void;
}

const FilterGroup: React.FC<FilterGroupProps> = ({
  deleteFilter,
  editFilter,
  filter,
}) => {
  const { sendEvent } = useLogWindowAnalytics();
  const { caseSensitive, expression, matchType, visible } = filter;

  const [newFilterExpression, setNewFilterExpression] = useState(expression);
  const [isEditing, setIsEditing] = useState(false);
  const [openAccordion, setOpenAccordion] = useState(true);
  const editorRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && openAccordion) editorRef.current?.focus();
  }, [isEditing, openAccordion]);

  const isValid = useMemo(
    () => (expression ? validateRegexp(expression) : true),
    [expression],
  );

  const isNewExpressionValid =
    validateRegexp(newFilterExpression) && newFilterExpression !== "";

  const resetEditState = () => {
    setIsEditing(false);
    setNewFilterExpression(expression);
  };

  const handleSubmit = () => {
    if (isNewExpressionValid) {
      editFilter("expression", newFilterExpression, filter);
      resetEditState();
    }
  };

  const showTooltip = !isValid && !isEditing;
  const validationMessage =
    newFilterExpression === ""
      ? "Filter cannot be empty"
      : `Invalid Regular Expression: ${getRegexpError(newFilterExpression)}`;

  return (
    <Accordion
      caretAlign={AccordionCaretAlign.Start}
      defaultOpen
      headerActions={
        <IconButtonContainer>
          <Toggle
            aria-label={visible ? "Hide filter" : "Show filter"}
            checked={visible}
            disabled={!isValid}
            onChange={() => editFilter("visible", !visible, filter)}
            size="xsmall"
            title={visible ? "Hide filter" : "Show filter"}
          />
          <IconButton
            aria-label="Edit filter"
            onClick={() => {
              if (isEditing) {
                resetEditState();
              } else {
                setIsEditing(true);
              }
              setOpenAccordion(true);
            }}
            title="Edit filter"
          >
            <Edit fill={gray.base} size="medium" />
          </IconButton>
          <IconButton
            aria-label="Delete filter"
            onClick={() => deleteFilter(expression)}
            title="Delete filter"
          >
            <X fill={gray.base} size="medium" />
          </IconButton>
        </IconButtonContainer>
      }
      onToggle={({ isVisible }) => {
        sendEvent({ active: isVisible, name: "Toggled filter active state" });
        setOpenAccordion(isVisible);
        if (isEditing) {
          resetEditState();
        }
      }}
      open={openAccordion}
      title={
        <AccordionTitle>
          {showTooltip && (
            <IconWithTooltip
              className={styles.validationIcon}
              color={red.base}
              data-testid="validation-error-icon"
              glyph="ImportantWithCircle"
            >
              {validationMessage}
            </IconWithTooltip>
          )}
          <FilterExpression as="span" expanded={openAccordion}>
            {expression}
          </FilterExpression>
        </AccordionTitle>
      }
      triggerClassName={styles.trigger}
      triggerLabel={expression.trim() ? undefined : "Whitespace-only filter"}
    >
      <AccordionContent>
        {isEditing && (
          <>
            <StyledTextInput
              ref={editorRef}
              aria-label="Edit filter name"
              data-testid="edit-filter-name"
              errorMessage={isNewExpressionValid ? "" : validationMessage}
              onChange={(e) => {
                setNewFilterExpression(e.target.value);
              }}
              onKeyDown={(e) =>
                e.key === "Enter" && isNewExpressionValid && handleSubmit()
              }
              placeholder="New filter definition"
              sizeVariant="small"
              spellCheck={false}
              state={isNewExpressionValid ? "none" : "error"}
              type="text"
              value={newFilterExpression}
            />
            <ButtonWrapper>
              <Button onClick={() => resetEditState()} size="xsmall">
                Cancel
              </Button>
              <Button
                disabled={!isNewExpressionValid}
                onClick={handleSubmit}
                size="xsmall"
                variant={Variant.PrimaryOutline}
              >
                Apply
              </Button>
            </ButtonWrapper>
          </>
        )}
        <StyledSegmentedControl
          aria-controls="Toggle case sensitivity"
          defaultValue={caseSensitive}
          label="Case"
          onChange={(value) =>
            editFilter("caseSensitive", value as CaseSensitivity, filter)
          }
          size="xsmall"
        >
          <Option disabled={!isValid} value={CaseSensitivity.Insensitive}>
            Insensitive
          </Option>
          <Option disabled={!isValid} value={CaseSensitivity.Sensitive}>
            Sensitive
          </Option>
        </StyledSegmentedControl>

        <StyledSegmentedControl
          aria-controls="Toggle match type"
          defaultValue={matchType}
          label="Match"
          onChange={(value) =>
            editFilter("matchType", value as MatchType, filter)
          }
          size="xsmall"
        >
          <Option disabled={!isValid} value={MatchType.Exact}>
            Exact
          </Option>
          <Option disabled={!isValid} value={MatchType.Inverse}>
            Inverse
          </Option>
        </StyledSegmentedControl>
      </AccordionContent>
    </Accordion>
  );
};

const AccordionTitle = styled.span`
  display: flex;
  align-items: flex-start;
  gap: ${size.xxs};
  min-width: 0;
`;

const AccordionContent = styled.div`
  display: flex;
  flex-direction: column;
  padding-top: ${size.xs};
  padding-right: ${size.xxs};
`;

const FilterExpression = styled(Body)<{ expanded: boolean } & BodyProps>`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: ${({ expanded }) => (expanded ? "unset" : 1)};
  overflow: hidden;
  min-width: 0;
  overflow-wrap: anywhere;
  text-align: start;
  line-height: var(--filter-line-height);
`;

const IconButtonContainer = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
`;

const StyledTextInput = styled(TextInput)`
  margin-top: ${size.xxs};
  width: 100%;
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${size.xxs};
  margin-top: ${size.xs};
`;

const StyledSegmentedControl = styled(SegmentedControl)`
  margin-top: ${size.xs};
  // Set the labels to have the same width so that the controls are aligned.
  > div:first-of-type {
    width: 44px;
  }
`;

export default FilterGroup;
