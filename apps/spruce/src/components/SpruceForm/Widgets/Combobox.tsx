import { deepEquals, enumOptionsValueForIndex, labelValue } from "@rjsf/utils";
import { Chip, ChipGroup } from "@via-ds/components/chip";
import { Combobox, ComboboxItem } from "@via-ds/components/combobox";
import ElementWrapper from "../ElementWrapper";
import { LeafyGreenSelect } from "./LeafyGreenWidgets";
import { EnumSpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

export const ComboboxWidget: React.FC<EnumSpruceWidgetProps> = (props) => {
  const {
    disabled,
    hideError,
    hideLabel,
    label,
    multiple,
    onChange,
    options,
    placeholder,
    rawErrors,
    readonly,
    value,
  } = props;
  // RJSF array enums pass ui:hideError in options.
  const visibleErrors =
    (hideError ?? options.hideError) ? undefined : rawErrors;
  const {
    "data-testid": dataTestId = "combobox",
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions = [],
  } = options;
  const optionKey = (selected: unknown) => {
    const index = enumOptions.findIndex((option) =>
      deepEquals(option.value, selected),
    );
    return index < 0 ? undefined : String(index);
  };
  if (!multiple) {
    return (
      <LeafyGreenSelect
        {...props}
        onChange={(key) => onChange(enumOptionsValueForIndex(key, enumOptions))}
        options={{
          ...options,
          enumOptions: enumOptions.map((option, index) => ({
            label: option.label,
            value: String(index),
          })),
          enumDisabled:
            enumDisabled?.map(optionKey).filter((key) => key !== undefined) ??
            [],
        }}
        rawErrors={visibleErrors}
        // An empty string keeps Select controlled after the value is cleared.
        value={optionKey(value) ?? ""}
      />
    );
  }

  const isDisabled = disabled || readonly;
  const widgetLabel = labelValue(label, hideLabel);
  const { errors, hasError } = processErrors(visibleErrors ?? []);
  const selectedValues: unknown[] = Array.isArray(value) ? value : [];
  const selectedKeys = selectedValues
    .map(optionKey)
    .filter((key) => key !== undefined);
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
        isDisabled={isDisabled}
        isInvalid={hasError}
        label={widgetLabel}
        onChange={
          isDisabled
            ? undefined
            : (keys) =>
                onChange(
                  enumOptionsValueForIndex(keys.map(String), enumOptions),
                )
        }
        placeholder={placeholder}
        selectionMode="multiple"
        showChips={!isDisabled}
        value={selectedKeys}
      >
        {enumOptions.map((option, index) => (
          <ComboboxItem
            key={JSON.stringify(option.value)}
            id={String(index)}
            isDisabled={enumDisabled?.includes(option.value)}
            textValue={option.label}
          >
            {option.label}
          </ComboboxItem>
        ))}
      </Combobox>
      {isDisabled && selectedKeys.length > 0 && (
        <ChipGroup aria-label={`${label} selections`}>
          {selectedKeys.map((key) => (
            <Chip key={key} id={key} isDisabled>
              {enumOptions[Number(key)].label}
            </Chip>
          ))}
        </ChipGroup>
      )}
    </ElementWrapper>
  );
};
