import { type ReactNode, useEffect, useId, useRef } from "react";
import { Banner } from "@leafygreen-ui/banner";
import { Checkbox } from "@leafygreen-ui/checkbox";
import { Combobox, ComboboxOption } from "@leafygreen-ui/combobox";
import { Copyable } from "@leafygreen-ui/copyable";
import { RadioBox, RadioBoxGroup } from "@leafygreen-ui/radio-box-group";
import { Radio, RadioGroup } from "@leafygreen-ui/radio-group";
import { Option, Select, Size as SelectSize } from "@leafygreen-ui/select";
import { TextInput, State as TextInputState } from "@leafygreen-ui/text-input";
import { Toggle } from "@leafygreen-ui/toggle";
import { Tooltip } from "@leafygreen-ui/tooltip";
import { Description, Label } from "@leafygreen-ui/typography";
import { getDecimalSeparator, labelValue } from "@rjsf/utils";
import { NumberField } from "@via-ds/components/number-field";
import { TextArea } from "@via-ds/components/text-area";
import { TextField } from "@via-ds/components/text-field";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
import { OneOf } from "@evg-ui/lib/types/utils";
import { cx } from "@evg-ui/lib/utils/css";
import ElementWrapper from "../ElementWrapper";
import styles from "./LeafyGreenWidgets.module.css";
import { EnumSpruceWidgetProps, SpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

const TextWidgetWrapper: React.FC<{
  children: ReactNode;
  options: SpruceWidgetProps["options"];
}> = ({ children, options }) => {
  const { elementWrapperCSS, elementWrapperClassName, warnings } = options;
  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      {children}
      {!!warnings?.length && (
        <p className={styles.warningText} data-testid="input-warning">
          {warnings.join(", ")}
        </p>
      )}
    </ElementWrapper>
  );
};

type TextWidgetProps = SpruceWidgetProps & { options: { optional?: boolean } };

const SpruceTextInput: React.FC<TextWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  placeholder,
  rawErrors,
  readonly,
  required,
  value,
}) => {
  const {
    ariaLabel,
    ariaLabelledBy,
    "data-testid": dataTestId,
    description,
    emptyValue,
    inputType,
    optional,
  } = options;
  const { errors, hasError } = processErrors(rawErrors ?? []);
  const descriptionId = useId();
  const widgetLabel = labelValue(label, hideLabel);

  return (
    <TextWidgetWrapper options={options}>
      <div className={description ? styles.describedTextField : undefined}>
        {description && (
          <p className={styles.textFieldDescription} id={descriptionId}>
            {description}
          </p>
        )}
        <TextField
          aria-describedby={description ? descriptionId : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          autoComplete="off"
          className={styles.textField}
          data-testid={dataTestId}
          errorMessage={hasError ? errors.join(", ") : undefined}
          isDisabled={disabled}
          isInvalid={hasError}
          isOptional={optional}
          isReadOnly={readonly}
          isRequired={required}
          label={widgetLabel || undefined}
          onChange={(nextValue) =>
            onChange(nextValue === "" ? (emptyValue ?? "") : nextValue)
          }
          placeholder={placeholder || undefined}
          type={inputType as "email" | "tel" | "text"}
          value={value == null ? "" : `${value}`}
        />
      </div>
    </TextWidgetWrapper>
  );
};

export const PasswordWidget: React.FC<TextWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  placeholder,
  rawErrors,
  readonly,
  required,
  value,
}) => {
  const { errors, hasError } = processErrors(rawErrors ?? []);

  return (
    <TextWidgetWrapper options={options}>
      <TextInput
        aria-label={options.ariaLabel}
        aria-labelledby={options.ariaLabelledBy}
        autoComplete="off"
        className={styles.passwordInput}
        data-testid={options["data-testid"]}
        description={options.description}
        disabled={disabled}
        errorMessage={hasError ? errors.join(", ") : undefined}
        label={labelValue(label, hideLabel, "") ?? ""}
        onChange={({ target }) =>
          onChange(
            target.value === "" ? (options.emptyValue ?? "") : target.value,
          )
        }
        optional={options.optional}
        placeholder={placeholder || undefined}
        readOnly={readonly}
        required={required}
        state={hasError ? TextInputState.Error : TextInputState.None}
        type="password"
        value={value == null ? "" : `${value}`}
      />
    </TextWidgetWrapper>
  );
};

export const NumberWidget: React.FC<TextWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  placeholder,
  rawErrors,
  readonly,
  required,
  schema,
  value,
}) => {
  const { errors, hasError } = processErrors(rawErrors ?? []);

  return (
    <TextWidgetWrapper options={options}>
      <NumberField
        aria-label={options.ariaLabel}
        aria-labelledby={options.ariaLabelledBy}
        commitBehavior="validate"
        data-testid={options["data-testid"]}
        description={options.description}
        errorMessage={hasError ? errors.join(", ") : undefined}
        formatOptions={{ maximumFractionDigits: 20, useGrouping: false }}
        isDisabled={disabled}
        isInvalid={hasError}
        isOptional={options.optional}
        isReadOnly={readonly}
        isRequired={required}
        label={labelValue(label, hideLabel) || undefined}
        maxValue={schema.maximum}
        minValue={schema.minimum}
        onChange={(nextValue) => {
          if (Number.isNaN(nextValue)) {
            onChange(options.emptyValue ?? "");
          } else {
            onChange(schema.type === "string" ? String(nextValue) : nextValue);
          }
        }}
        placeholder={placeholder || undefined}
        showSteppers={false}
        value={
          value == null || value === ""
            ? NaN
            : Number(String(value).replace(getDecimalSeparator(), "."))
        }
      />
    </TextWidgetWrapper>
  );
};

export const LeafyGreenTextInput: React.FC<TextWidgetProps> = (props) => {
  switch (props.options.inputType) {
    case "number":
      return <NumberWidget {...props} />;
    case "password":
      return <PasswordWidget {...props} />;
    default:
      return <SpruceTextInput {...props} />;
  }
};

export const LeafyGreenCheckBox: React.FC<SpruceWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  rawErrors,
  readonly,
  value,
}) => {
  const {
    bold,
    customLabel,
    "data-testid": dataTestId,
    "data-testid-banner": dataTestIdBanner,
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    tooltipDescription,
    warnings,
  } = options;
  const { errors, hasError } = processErrors(rawErrors ?? []);
  const checkboxLabel =
    labelValue(
      <>
        {customLabel || label}
        {tooltipDescription && (
          <Tooltip
            justify="middle"
            trigger={
              <span className={styles.iconContainer}>
                <InfoWithCircle size="small" />
              </span>
            }
            triggerEvent="hover"
          >
            {tooltipDescription}
          </Tooltip>
        )}
      </>,
      hideLabel,
      false,
    ) ?? false;
  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <Checkbox
        bold={bold || false}
        checked={value}
        data-testid={dataTestId}
        description={description}
        disabled={disabled || readonly}
        label={checkboxLabel}
        onChange={(e) => onChange(e.target.checked)}
      />
      {hasError ? (
        <Banner
          className={styles.banner}
          data-testid="error-banner"
          variant="danger"
        >
          {errors.join(", ")}
        </Banner>
      ) : null}
      {warnings?.length ? (
        <Banner
          className={styles.banner}
          data-testid={dataTestIdBanner || "warning-banner"}
          variant="warning"
        >
          {warnings.join(", ")}
        </Banner>
      ) : null}
    </ElementWrapper>
  );
};

export const LeafyGreenCopyable: React.FC<SpruceWidgetProps> = ({
  hideLabel,
  label,
  options,
  value,
}) => {
  const { description } = options;
  const widgetLabel = labelValue(label, hideLabel);
  return (
    <ElementWrapper limitMaxWidth>
      <Copyable description={description} label={widgetLabel}>
        {value}
      </Copyable>
    </ElementWrapper>
  );
};

export const LeafyGreenToggle: React.FC<SpruceWidgetProps> = ({
  disabled,
  hideLabel,
  id,
  label,
  onChange,
  options,
  readonly,
  value,
}) => {
  const {
    customLabel,
    "data-testid": dataTestId,
    description,
    descriptionNode,
    elementWrapperCSS,
    elementWrapperClassName,
  } = options;
  const widgetLabel = labelValue(customLabel || label, hideLabel);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <div className={styles.toggleWrapper}>
        <Toggle
          {...(widgetLabel
            ? { "aria-labelledby": `${id}-label` }
            : { "aria-label": label })}
          checked={value}
          data-testid={dataTestId}
          disabled={disabled || readonly}
          id={id}
          onChange={(checked) => onChange(checked)}
          size="xsmall"
        />
        {widgetLabel && (
          <Label htmlFor={id} id={`${id}-label`}>
            {widgetLabel}
          </Label>
        )}
      </div>
      {descriptionNode ||
        (description && (
          <Description className={styles.toggleDescription}>
            {description}
          </Description>
        ))}
    </ElementWrapper>
  );
};

export const LeafyGreenSelect: React.FC<
  {
    options: {
      allowDeselect?: boolean;
      optionsLabelMap?: Record<string, React.ReactNode>;
    };
  } & EnumSpruceWidgetProps
> = ({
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
    allowDeselect,
    ariaLabelledBy,
    "data-testid": dataTestId,
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions,
    optionsLabelMap,
    sizeVariant,
  } = options;
  const { hasError } = processErrors(rawErrors ?? []);
  const widgetLabel = labelValue(label, hideLabel, "") ?? "";

  const isDisabled = disabled || readonly;
  const labelProps: OneOf<{ label: string }, { "aria-labelledby": string }> =
    ariaLabelledBy
      ? { "aria-labelledby": ariaLabelledBy }
      : { label: widgetLabel };

  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <Select
        allowDeselect={allowDeselect !== false}
        description={description}
        disabled={isDisabled}
        value={value}
        {...labelProps}
        data-testid={dataTestId}
        errorMessage={hasError ? rawErrors?.join(", ") : ""}
        id={dataTestId}
        name={dataTestId}
        onChange={(v: string) => onChange(v)}
        placeholder={placeholder}
        size={sizeVariant as SelectSize}
        state={hasError && !disabled ? "error" : "none"}
      >
        {enumOptions.map((o) => {
          // LG Select doesn't handle disabled options well. So we need to ensure the selected option is not disabled
          const optionDisabled =
            (value !== o.value && enumDisabled?.includes(o.value)) ?? false;
          return (
            <Option key={o.value} disabled={optionDisabled} value={o.value}>
              {optionsLabelMap ? optionsLabelMap[o.value] : o.label}
            </Option>
          );
        })}
      </Select>
    </ElementWrapper>
  );
};

export const LeafyGreenRadio: React.FC<EnumSpruceWidgetProps> = ({
  disabled,
  hideLabel,
  id,
  label,
  onChange,
  options,
  value,
}) => {
  const {
    bold,
    "data-testid": dataTestId,
    elementWrapperCSS,
    elementWrapperClassName,
    enumDisabled,
    enumOptions,
    inline,
  } = options;
  const widgetLabel = labelValue(label, hideLabel);
  // RadioGroup components do not accept boolean props for value, so use the indices instead.
  const valueMap = enumOptions.map(({ value: val }) => val);

  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      {widgetLabel && (
        <div
          className={cx(
            styles.labelContainer,
            inline && styles.inlineLabelContainer,
          )}
        >
          <Label
            disabled={disabled}
            htmlFor={id}
            style={{ fontWeight: bold ? "bold" : "normal" }}
          >
            {widgetLabel}
          </Label>
        </div>
      )}
      <RadioGroup
        bold={false}
        className={inline ? styles.radioGroupInline : undefined}
        data-testid={dataTestId}
        id={id}
        name={label}
        onChange={(e) => onChange(valueMap[Number(e.target.value)])}
        value={valueMap.indexOf(value)}
      >
        {enumOptions.map((o) => {
          const optionDisabled = enumDisabled?.includes(o.value) ?? false;
          const { description } = o.schema ?? {};
          return (
            <Radio
              key={valueMap.indexOf(o.value)}
              data-label={o.label}
              description={description}
              disabled={disabled || optionDisabled}
              value={valueMap.indexOf(o.value)}
            >
              {o.label}
            </Radio>
          );
        })}
      </RadioGroup>
    </ElementWrapper>
  );
};

export const LeafyGreenRadioBox: React.FC<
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

  // Workaround because {ui:widget: hidden} does not play nicely with this widget
  const hide = uiSchema?.["ui:hide"] ?? false;
  if (hide) {
    return null;
  }

  // RadioBox components do not accept boolean props for value, so use the indices instead.
  const valueMap = enumOptions.map(({ value: val }) => val);

  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      {shouldShowLabel && (
        <div className={styles.labelContainer}>
          <Label disabled={disabled} htmlFor={id}>
            {widgetLabel}
          </Label>
          {description && <Description>{description}</Description>}
        </div>
      )}
      {!!errors && (
        <Banner
          className={styles.banner}
          data-testid="error-banner"
          variant="danger"
        >
          {errors.join(", ")}
        </Banner>
      )}
      {!!warnings && (
        <Banner
          className={styles.banner}
          data-testid="warning-banner"
          variant="warning"
        >
          {warnings.join(", ")}
        </Banner>
      )}
      <RadioBoxGroup
        className={styles.radioBoxGroup}
        data-testid={dataTestId}
        id={id}
        name={label}
        onChange={(e) => onChange(valueMap[Number(e.target.value)])}
        value={valueMap.indexOf(value)}
      >
        {enumOptions.map((o) => {
          const optionDisabled = enumDisabled?.includes(o.value) ?? false;
          return (
            <RadioBox
              key={valueMap.indexOf(o.value)}
              className={styles.radioBox}
              disabled={disabled || optionDisabled}
              value={valueMap.indexOf(o.value)}
            >
              {o.label}
            </RadioBox>
          );
        })}
      </RadioBoxGroup>
    </ElementWrapper>
  );
};

export const LeafyGreenTextArea: React.FC<SpruceWidgetProps> = ({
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
    "data-testid": dataTestId,
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    emptyValue = "",
    focusOnMount,
    rows,
  } = options;

  const { errors, hasError } = processErrors(rawErrors ?? []);
  const widgetLabel = labelValue(label, hideLabel);
  const el = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (focusOnMount) {
      const textarea = el.current;
      if (textarea) {
        textarea.focus();
        textarea.selectionStart = textarea.value.length;
        textarea.selectionEnd = textarea.value.length;
      }
    }
  }, [focusOnMount]);

  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <TextArea
        ref={el}
        className={styles.textArea}
        data-testid={dataTestId}
        description={description}
        errorMessage={hasError ? errors.join(", ") : undefined}
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        label={widgetLabel || undefined}
        onChange={(v) => (v === "" ? onChange(emptyValue) : onChange(v))}
        placeholder={placeholder || undefined}
        rows={rows}
        value={value ?? ""}
      />
    </ElementWrapper>
  );
};

export const LeafyGreenCombobox: React.FC<EnumSpruceWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  readonly,
  value,
}) => {
  const {
    "data-testid": dataTestId = "combobox",
    description,
    elementWrapperCSS,
    elementWrapperClassName,
    enumOptions = [],
  } = options;

  const isDisabled = disabled || readonly;
  const widgetLabel = labelValue(label, hideLabel);

  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <Combobox
        clearable={false}
        data-testid={dataTestId}
        description={description}
        disabled={isDisabled}
        label={widgetLabel}
        // @ts-expect-error: onChange types are not compatible.
        onChange={(v: string) => onChange(v)}
        value={value}
      >
        {enumOptions.map((o) => (
          <ComboboxOption key={o.value} displayName={o.label} value={o.value} />
        ))}
      </Combobox>
    </ElementWrapper>
  );
};
