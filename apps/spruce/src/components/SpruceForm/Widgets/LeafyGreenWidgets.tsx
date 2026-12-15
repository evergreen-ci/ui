import { useEffect, useId, useRef } from "react";
import { Combobox, ComboboxOption } from "@leafygreen-ui/combobox";
import {
  SegmentedControl,
  SegmentedControlOption,
  SegmentedControlProps,
} from "@leafygreen-ui/segmented-control";
import { TextInput, State as TextInputState } from "@leafygreen-ui/text-input";
import { labelValue } from "@rjsf/utils";
import { Banner } from "@via-ds/components/banner";
import { Checkbox } from "@via-ds/components/checkbox";
import { Copyable } from "@via-ds/components/copyable";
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
import ElementWrapper from "../ElementWrapper";
import styles from "./LeafyGreenWidgets.module.css";
import { EnumSpruceWidgetProps, SpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

export const LeafyGreenTextInput: React.FC<
  { options: { optional?: boolean } } & SpruceWidgetProps
> = ({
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
    elementWrapperCSS,
    elementWrapperClassName,
    inputType,
    optional,
    warnings,
  } = options;

  const { errors, hasError } = processErrors(rawErrors ?? []);
  const emptyValue = options.emptyValue ?? "";
  const widgetLabel = labelValue(label, hideLabel, "") ?? "";
  const handleChange = (nextValue: string) =>
    onChange(nextValue === "" ? emptyValue : nextValue);
  const inputProps = {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    autoComplete: "off",
    "data-testid": dataTestId,
    description,
    errorMessage: hasError ? errors.join(", ") : undefined,
    placeholder: placeholder || undefined,
    value: value === null || value === undefined ? "" : `${value}`,
  };

  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      {inputType === "password" ? (
        // Keep saved credentials masked. Via TextField always adds a reveal button.
        <TextInput
          {...inputProps}
          className={styles.passwordInput}
          disabled={disabled || readonly}
          label={widgetLabel}
          onChange={({ target }) => handleChange(target.value)}
          optional={optional}
          required={required}
          state={hasError ? TextInputState.Error : TextInputState.None}
          type="password"
        />
      ) : (
        <TextField
          {...inputProps}
          isDisabled={disabled || readonly}
          isInvalid={hasError}
          isOptional={optional}
          isRequired={required}
          label={widgetLabel || undefined}
          onChange={handleChange}
          type={inputType as "email" | "number" | "tel" | "text"}
        />
      )}
      {!!warnings?.length && (
        <p className={styles.warningText} data-testid="input-warning">
          {warnings.join(", ")}
        </p>
      )}
    </ElementWrapper>
  );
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
          {checkboxLabel}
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
        data-testid={dataTestId}
        description={description}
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

  // TODO: Pass `rows` directly once https://github.com/10gen/via/pull/1009 is published.
  // Via's TextArea doesn't accept `rows`, so set it on the underlying element.
  useEffect(() => {
    if (rows && el.current) {
      el.current.rows = rows;
    }
  }, [rows]);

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
        value={value ?? ""}
      />
    </ElementWrapper>
  );
};

export const LeafyGreenSegmentedControl: React.FC<EnumSpruceWidgetProps> = ({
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

  const isDisabled = disabled || readonly;
  const widgetLabel = labelValue(label, hideLabel);

  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <SegmentedControl
        aria-controls={ariaControls?.join(" ")}
        className={styles.segmentedControl}
        data-testid={dataTestId}
        label={widgetLabel}
        onChange={onChange}
        size={sizeVariant as SegmentedControlProps["size"]}
        value={value}
      >
        {enumOptions.map((o) => {
          const optionDisabled = enumDisabled?.includes(o.value) ?? false;
          return (
            <SegmentedControlOption
              key={o.value}
              disabled={isDisabled || optionDisabled}
              value={o.value}
            >
              {o.label}
            </SegmentedControlOption>
          );
        })}
      </SegmentedControl>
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
