import {
  enumOptionSelectedValue,
  enumOptionsValueForIndex,
  labelValue,
} from "@rjsf/utils";
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlProps,
} from "@via-ds/components/segmented-control";
import { cx } from "@evg-ui/lib/utils/css";
import ElementWrapper from "../ElementWrapper";
import styles from "./SegmentedControl.module.css";
import { EnumSpruceWidgetProps } from "./types";

export const SegmentedControlWidget: React.FC<EnumSpruceWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  readonly,
  value,
}) => {
  const {
    "aria-controls": ariaControls,
    ariaLabel,
    "data-testid": dataTestId,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions,
    sizeVariant,
  } = options;
  const widgetLabel = labelValue(label, hideLabel) || undefined;
  const selectedIndex = enumOptionSelectedValue(value, enumOptions, false);
  // Via selects the first item when the controlled value is undefined.
  const selectedKey = selectedIndex ?? "";
  const size = sizeVariant === "xsmall" ? "small" : sizeVariant;
  return (
    <ElementWrapper
      className={cx(styles.wrapper, elementWrapperClassName)}
      css={elementWrapperCSS}
    >
      <SegmentedControl
        aria-controls={ariaControls?.join(" ")}
        aria-label={widgetLabel ? undefined : (ariaLabel ?? label)}
        data-testid={dataTestId}
        isDisabled={disabled || readonly}
        label={widgetLabel}
        onChange={(key) =>
          onChange(enumOptionsValueForIndex(String(key), enumOptions))
        }
        size={size as SegmentedControlProps["size"]}
        value={selectedKey}
      >
        {enumOptions.map((option, index) => (
          <SegmentedControlItem
            key={`${typeof option.value}:${option.value}`}
            isDisabled={enumDisabled?.includes(option.value)}
            value={String(index)}
          >
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </ElementWrapper>
  );
};
