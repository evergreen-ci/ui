import { labelValue } from "@rjsf/utils";
import { Combobox, ComboboxItem } from "@via-ds/components/combobox";
import ElementWrapper from "../ElementWrapper";
import { EnumSpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

export const ComboboxWidget: React.FC<EnumSpruceWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  placeholder,
  rawErrors,
  readonly,
  value,
}) => {
  const {
    "data-testid": dataTestId = "combobox",
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions = [],
  } = options;
  const widgetLabel = labelValue(label, hideLabel);
  const { errors, hasError } = processErrors(rawErrors ?? []);
  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <Combobox<object, "multiple">
        aria-label={widgetLabel ? undefined : label}
        data-testid={dataTestId}
        description={description}
        errorMessage={hasError ? errors.join(", ") : undefined}
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        label={widgetLabel}
        onChange={(keys) => onChange(keys.map(String))}
        placeholder={placeholder}
        selectionMode="multiple"
        value={value ?? []}
      >
        {enumOptions.map((option) => (
          <ComboboxItem
            key={option.value}
            id={option.value}
            isDisabled={enumDisabled?.includes(option.value)}
            textValue={option.label}
          >
            {option.label}
          </ComboboxItem>
        ))}
      </Combobox>
    </ElementWrapper>
  );
};
