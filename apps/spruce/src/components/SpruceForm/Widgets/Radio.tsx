import { Banner } from "@leafygreen-ui/banner";
import { labelValue } from "@rjsf/utils";
import { Radio, RadioGroup } from "@via-ds/components/radio-group";
import {
  SelectionBox,
  SelectionBoxGroup,
} from "@via-ds/components/selection-box-group";
import { Text } from "@via-ds/components/typography";
import ElementWrapper from "../ElementWrapper";
import styles from "./LeafyGreenWidgets.module.css";
import { EnumSpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

export const RadioWidget: React.FC<EnumSpruceWidgetProps> = ({
  disabled,
  hideLabel,
  id,
  label,
  onChange,
  options,
  rawErrors,
  readonly,
  value,
}) => {
  const {
    "data-testid": dataTestId,
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions,
    inline,
  } = options;
  // Group values are strings; indices preserve boolean and string form values.
  const valueMap = enumOptions.map(({ value: optionValue }) => optionValue);
  const { errors, hasError } = processErrors(rawErrors ?? []);
  const widgetLabel = labelValue(label, hideLabel);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <RadioGroup
        aria-label={widgetLabel ? undefined : label}
        data-testid={dataTestId}
        description={description}
        errorMessage={hasError ? errors.join(", ") : undefined}
        id={id}
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        label={widgetLabel}
        name={label}
        onChange={(key) => onChange(valueMap[Number(key)])}
        orientation={inline ? "horizontal" : "vertical"}
        value={
          valueMap.includes(value) ? String(valueMap.indexOf(value)) : null
        }
      >
        {enumOptions.map((option, index) => (
          <Radio
            key={`${typeof option.value}:${option.value}`}
            data-label={option.label}
            isDisabled={enumDisabled?.includes(option.value)}
            value={String(index)}
          >
            {option.label}
            {option.schema?.description && (
              <Text slot="description">{option.schema.description}</Text>
            )}
          </Radio>
        ))}
      </RadioGroup>
    </ElementWrapper>
  );
};

export const RadioBoxWidget: React.FC<
  {
    options: { description: string | React.JSX.Element };
  } & EnumSpruceWidgetProps
> = ({
  disabled,
  hideLabel,
  id,
  label,
  onChange,
  options,
  rawErrors,
  readonly,
  uiSchema,
  value,
}) => {
  const {
    "data-testid": dataTestId,
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions,
    errors,
    showLabel,
    warnings,
  } = options;
  const shouldShowLabel = showLabel ?? !hideLabel;
  const widgetLabel = labelValue(label, !shouldShowLabel);
  if (uiSchema?.["ui:hide"]) {
    return null;
  }
  const valueMap = enumOptions.map(({ value: optionValue }) => optionValue);
  const validation = processErrors(rawErrors ?? []);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      {!!errors?.length && (
        <Banner
          className={styles.banner}
          data-testid="error-banner"
          variant="danger"
        >
          {errors.join(", ")}
        </Banner>
      )}
      {!!warnings?.length && (
        <Banner
          className={styles.banner}
          data-testid="warning-banner"
          variant="warning"
        >
          {warnings.join(", ")}
        </Banner>
      )}
      <SelectionBoxGroup
        aria-label={widgetLabel ? undefined : label}
        className={styles.radioBoxGroup}
        data-testid={dataTestId}
        description={shouldShowLabel ? description : undefined}
        errorMessage={
          validation.hasError ? validation.errors.join(", ") : undefined
        }
        id={id}
        isDisabled={disabled || readonly}
        isInvalid={validation.hasError}
        label={widgetLabel}
        name={label}
        onChange={(keys) => {
          if (keys.length) {
            onChange(valueMap[Number(keys[0])]);
          }
        }}
        selectionMode="single"
        value={
          valueMap.includes(value) ? [String(valueMap.indexOf(value))] : []
        }
      >
        {enumOptions.map((option, index) => (
          <SelectionBox
            key={`${typeof option.value}:${option.value}`}
            isDisabled={enumDisabled?.includes(option.value)}
            value={String(index)}
          >
            {option.label}
          </SelectionBox>
        ))}
      </SelectionBoxGroup>
    </ElementWrapper>
  );
};
