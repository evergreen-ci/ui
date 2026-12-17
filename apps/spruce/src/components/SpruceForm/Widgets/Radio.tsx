import { Banner } from "@leafygreen-ui/banner";
import {
  enumOptionSelectedValue,
  enumOptionsValueForIndex,
  labelValue,
} from "@rjsf/utils";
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
        name={id}
        onChange={(key) => onChange(enumOptionsValueForIndex(key, enumOptions))}
        orientation={inline ? "horizontal" : "vertical"}
        value={enumOptionSelectedValue(
          value,
          enumOptions,
          false,
          "indexed",
          null,
        )}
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
  const validation = processErrors(rawErrors ?? []);
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const showDescription = shouldShowLabel && !!description;
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      {shouldShowLabel && (
        <div
          className={styles.radioBoxLabelContainer}
          data-disabled={disabled || undefined}
        >
          <Text elementType="div" id={labelId} textStyle="heading6">
            {widgetLabel}
          </Text>
          {showDescription && (
            <Text
              className={styles.radioBoxDescription}
              elementType="div"
              id={descriptionId}
            >
              {description}
            </Text>
          )}
        </div>
      )}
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
        alignment="center"
        aria-describedby={showDescription ? descriptionId : undefined}
        aria-label={shouldShowLabel ? undefined : label}
        aria-labelledby={shouldShowLabel ? labelId : undefined}
        className={styles.radioBoxGroup}
        data-testid={dataTestId}
        errorMessage={
          validation.hasError ? validation.errors.join(", ") : undefined
        }
        id={id}
        isDisabled={disabled || readonly}
        isInvalid={validation.hasError}
        name={id}
        onChange={(keys) => {
          if (keys.length) {
            onChange(enumOptionsValueForIndex(keys[0], enumOptions));
          }
        }}
        selectionMode="single"
        value={enumOptionSelectedValue([value], enumOptions, true)}
      >
        {enumOptions.map((option, index) => (
          <SelectionBox
            key={`${typeof option.value}:${option.value}`}
            className={styles.radioBox}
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
