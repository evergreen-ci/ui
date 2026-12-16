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
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <SegmentedControl
        aria-controls={ariaControls?.join(" ")}
        aria-label={widgetLabel ? undefined : (ariaLabel ?? label)}
        data-testid={dataTestId}
        isDisabled={disabled || readonly}
        label={widgetLabel}
        onChange={(key) => {
          if (key !== selectedKey) {
            onChange(enumOptionsValueForIndex(String(key), enumOptions));
          }
        }}
        onFocus={({ currentTarget, relatedTarget }) => {
          // Via uses toolbar focus management, which enters on the first or last item.
          if (
            !currentTarget.contains(relatedTarget) &&
            currentTarget.querySelector(":focus-visible")
          ) {
            currentTarget
              .querySelector<HTMLButtonElement>(
                'button[aria-checked="true"]:enabled',
              )
              ?.focus();
          }
        }}
        size={sizeVariant as SegmentedControlProps["size"]}
        value={selectedKey}
      >
        {enumOptions.map((option, index) => (
          <SegmentedControlItem
            key={JSON.stringify(option.value)}
            className={styles.segment}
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
