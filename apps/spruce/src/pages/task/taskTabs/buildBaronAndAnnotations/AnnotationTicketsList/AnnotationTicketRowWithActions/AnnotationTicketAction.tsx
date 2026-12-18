import { Button } from "@via-ds/components/button";
import { Icon, IconProps } from "@evg-ui/lib/components/Icon";
import Popconfirm from "@evg-ui/lib/components/Popconfirm";
import { DisabledButtonTooltip } from "components/DisabledButtonTooltip";

interface AnnotationTicketActionProps {
  "aria-label": string;
  confirmMessage: string;
  "data-testid": string;
  iconGlyph: IconProps["glyph"];
  onConfirm: () => void;
  userCanModify: boolean;
}

export const AnnotationTicketAction: React.FC<AnnotationTicketActionProps> = ({
  "aria-label": ariaLabel,
  confirmMessage,
  "data-testid": dataTestId,
  iconGlyph,
  onConfirm,
  userCanModify,
}) =>
  userCanModify ? (
    <Popconfirm
      onConfirm={onConfirm}
      side="right"
      trigger={
        <Button aria-label={ariaLabel} data-testid={dataTestId} size="small">
          <Icon glyph={iconGlyph} />
        </Button>
      }
    >
      {confirmMessage}
    </Popconfirm>
  ) : (
    <DisabledButtonTooltip
      isDisabled
      reason="You are not authorized to edit failure details."
    >
      <Button
        aria-label={ariaLabel}
        data-testid={dataTestId}
        isDisabled
        size="small"
      >
        <Icon glyph={iconGlyph} />
      </Button>
    </DisabledButtonTooltip>
  );
