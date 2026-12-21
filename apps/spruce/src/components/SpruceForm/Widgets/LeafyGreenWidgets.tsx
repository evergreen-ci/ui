import { type ReactNode, useEffect, useId, useRef } from "react";
import { Banner as LeafyGreenBanner } from "@leafygreen-ui/banner";
import { Combobox, ComboboxOption } from "@leafygreen-ui/combobox";
import { RadioBox, RadioBoxGroup } from "@leafygreen-ui/radio-box-group";
import { Radio, RadioGroup } from "@leafygreen-ui/radio-group";
import { TextInput, State as TextInputState } from "@leafygreen-ui/text-input";
import { Description, Label } from "@leafygreen-ui/typography";
import { getDecimalSeparator, labelValue } from "@rjsf/utils";
import { Banner } from "@via-ds/components/banner";
import { Checkbox } from "@via-ds/components/checkbox";
import { Copyable } from "@via-ds/components/copyable";
import { NumberField } from "@via-ds/components/number-field";
import { Select, SelectItem } from "@via-ds/components/select";
import { Switch } from "@via-ds/components/switch";
import { TextArea } from "@via-ds/components/text-area";
import { TextField } from "@via-ds/components/text-field";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Description as ViaDescription } from "@via-ds/components/typography";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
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
  const descriptionId = useId();
  const checkboxLabel = labelValue(customLabel || label, hideLabel);
  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <div className={styles.checkboxRow}>
        <Checkbox
          aria-describedby={description ? descriptionId : undefined}
          aria-label={checkboxLabel ? undefined : label}
          className={bold ? styles.boldCheckbox : undefined}
          data-testid={dataTestId}
          isDisabled={disabled || readonly}
          isSelected={!!value}
          onChange={onChange}
        >
          {checkboxLabel && <span>{checkboxLabel}</span>}
        </Checkbox>
        {checkboxLabel && tooltipDescription && (
          <TooltipRoot align="center" side="top">
            <TooltipTrigger>
              <button
                aria-label={`More information about ${checkboxLabel}`}
                className={styles.checkboxTooltip}
                type="button"
              >
                <InfoWithCircle aria-hidden="true" size="small" />
              </button>
            </TooltipTrigger>
            <Tooltip>{tooltipDescription}</Tooltip>
          </TooltipRoot>
        )}
      </div>
      {description && (
        <ViaDescription
          className={styles.checkboxDescription}
          id={descriptionId}
        >
          {description}
        </ViaDescription>
      )}
      {hasError ? (
        <Banner
          className={styles.banner}
          data-testid="error-banner"
          variant="error"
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
  const labelId = useId();
  const descriptionId = useId();
  const { description } = options;
  const widgetLabel = labelValue(label, hideLabel);
  return (
    <ElementWrapper limitMaxWidth>
      {widgetLabel && (
        <span className={styles.copyableLabel} id={labelId}>
          {widgetLabel}
        </span>
      )}
      {description && (
        <ViaDescription
          className={styles.copyableDescription}
          id={descriptionId}
        >
          {description}
        </ViaDescription>
      )}
      <Copyable
        aria-describedby={description ? descriptionId : undefined}
        aria-label={widgetLabel ? undefined : label}
        aria-labelledby={widgetLabel ? labelId : undefined}
        role="group"
      >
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
      <Switch
        aria-label={widgetLabel ? undefined : label}
        data-testid={dataTestId}
        description={descriptionNode ?? description}
        id={id}
        isDisabled={disabled || readonly}
        isSelected={!!value}
        onChange={onChange}
        size="small"
      >
        {widgetLabel}
      </Switch>
    </ElementWrapper>
  );
};

const selectSizes: Record<string, "small" | "medium" | "large"> = {
  xsmall: "small",
  small: "small",
  default: "medium",
  large: "large",
};

export const LeafyGreenSelect: React.FC<
  {
    options: {
      optionsLabelMap?: Record<string, React.ReactNode>;
    };
  } & EnumSpruceWidgetProps
> = ({
  disabled,
  hideLabel,
  id,
  label,
  onChange,
  options,
  placeholder,
  rawErrors,
  readonly,
  value,
}) => {
  const {
    ariaLabel,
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
  const { errors, hasError } = processErrors(rawErrors ?? []);
  const widgetLabel = ariaLabelledBy ? undefined : labelValue(label, hideLabel);

  const isDisabled = disabled || readonly;

  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <Select
        aria-label={ariaLabel ?? (widgetLabel ? undefined : label)}
        aria-labelledby={ariaLabelledBy}
        className={styles.selectField}
        data-testid={dataTestId}
        description={description}
        dropdownWidthBasis="option"
        errorMessage={hasError ? errors.join(", ") : undefined}
        id={id}
        isDisabled={isDisabled}
        isInvalid={hasError && !isDisabled}
        label={widgetLabel || undefined}
        name={dataTestId}
        onChange={(key) => onChange(key ?? undefined)}
        placeholder={placeholder}
        selectionMode="single"
        size={sizeVariant ? selectSizes[sizeVariant] : undefined}
        value={value ?? null}
      >
        {enumOptions.map((o) => (
          <SelectItem
            key={o.value}
            aria-label={o.label}
            id={o.value}
            isDisabled={
              // The selected option stays enabled so the current value can't become unselectable.
              value !== o.value && (enumDisabled?.includes(o.value) ?? false)
            }
            textValue={o.label}
          >
            {optionsLabelMap ? optionsLabelMap[o.value] : o.label}
          </SelectItem>
        ))}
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
        <LeafyGreenBanner
          className={styles.banner}
          data-testid="error-banner"
          variant="danger"
        >
          {errors.join(", ")}
        </LeafyGreenBanner>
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
