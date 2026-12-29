import { labelValue } from "@rjsf/utils";
import { Description, Label } from "@via-ds/components/typography";
import { DayPicker } from "components/DayPicker";
import ElementWrapper from "../ElementWrapper";
import { SpruceWidgetProps } from "./types";

export const DayPickerWidget: React.FC<SpruceWidgetProps> = ({
  disabled,
  hideLabel,
  id,
  label,
  onChange,
  options,
  readonly,
  value,
}) => {
  const { description, elementWrapperCSS, elementWrapperClassName, showLabel } =
    options;
  const shouldShowLabel = showLabel ?? !hideLabel;
  const widgetLabel = labelValue(label, !shouldShowLabel);

  const isDisabled = disabled || readonly;

  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      {shouldShowLabel && (
        <div>
          <Label htmlFor={id} isDisabled={isDisabled}>
            {widgetLabel}
          </Label>
        </div>
      )}
      {description && <Description>{description}</Description>}
      <DayPicker
        defaultState={value}
        disabled={isDisabled}
        onChange={onChange}
      />
    </ElementWrapper>
  );
};
