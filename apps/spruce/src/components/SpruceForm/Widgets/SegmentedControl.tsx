import { labelValue } from "@rjsf/utils";
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlProps,
} from "@via-ds/components/segmented-control";
import ElementWrapper from "../ElementWrapper";
import styles from "./LeafyGreenWidgets.module.css";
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
    "data-testid": dataTestId,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions,
    sizeVariant,
  } = options;
  const widgetLabel = labelValue(label, hideLabel);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <SegmentedControl
        aria-controls={ariaControls?.join(" ")}
        aria-label={widgetLabel ? undefined : label}
        className={styles.segmentedControl}
        data-testid={dataTestId}
        isDisabled={disabled || readonly}
        label={widgetLabel}
        onChange={(key) => onChange(String(key))}
        size={sizeVariant as SegmentedControlProps["size"]}
        value={value}
      >
        {enumOptions.map((option) => (
          <SegmentedControlItem
            key={option.value}
            isDisabled={enumDisabled?.includes(option.value)}
            value={option.value}
          >
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </ElementWrapper>
  );
};
