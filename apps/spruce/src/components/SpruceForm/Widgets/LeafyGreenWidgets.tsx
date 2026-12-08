import { useEffect, useId, useRef } from "react";
import { Banner as LeafyGreenBanner } from "@leafygreen-ui/banner";
import { Combobox, ComboboxOption } from "@leafygreen-ui/combobox";
import { DatePicker } from "@leafygreen-ui/date-picker";
import { RadioBox, RadioBoxGroup } from "@leafygreen-ui/radio-box-group";
import { Radio, RadioGroup } from "@leafygreen-ui/radio-group";
import {
  SegmentedControl,
  SegmentedControlOption,
  SegmentedControlProps,
} from "@leafygreen-ui/segmented-control";
import { Option, Select, Size as SelectSize } from "@leafygreen-ui/select";
import { Description, Label } from "@leafygreen-ui/typography";
import { labelValue } from "@rjsf/utils";
import { Banner } from "@via-ds/components/banner";
import { Checkbox } from "@via-ds/components/checkbox";
import { Copyable } from "@via-ds/components/copyable";
import { Switch } from "@via-ds/components/switch";
import { TextArea } from "@via-ds/components/text-area";
import { TextField } from "@via-ds/components/text-field";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import {
  Description as ViaDescription,
  Label as ViaLabel,
} from "@via-ds/components/typography";
import InfoWithCircle from "@via-ds/icons/InfoWithCircle";
import { OneOf } from "@evg-ui/lib/types/utils";
import { cx } from "@evg-ui/lib/utils/css";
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

  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <TextField
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        autoComplete="off"
        data-testid={dataTestId}
        description={description}
        errorMessage={hasError ? errors.join(", ") : undefined}
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        isOptional={optional}
        label={widgetLabel || undefined}
        onChange={(v) => (v === "" ? onChange(emptyValue) : onChange(v))}
        placeholder={placeholder || undefined}
        type={inputType as "email" | "number" | "password" | "tel" | "text"}
        value={value === null || value === undefined ? "" : `${value}`}
      />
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
  const checkboxLabel =
    labelValue(
      <>
        {customLabel || label}
        {tooltipDescription && (
          <TooltipRoot align="center" side="top">
            <TooltipTrigger>
              <span className={styles.iconContainer}>
                <InfoWithCircle size="small" />
              </span>
            </TooltipTrigger>
            <Tooltip>{tooltipDescription}</Tooltip>
          </TooltipRoot>
        )}
      </>,
      hideLabel,
      false,
    ) || undefined;
  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <Checkbox
        aria-label={hideLabel ? label : undefined}
        className={bold ? styles.boldCheckbox : undefined}
        data-testid={dataTestId}
        isDisabled={disabled || readonly}
        isSelected={!!value}
        onChange={onChange}
      >
        {checkboxLabel}
      </Checkbox>
      {description && (
        <ViaDescription className={styles.checkboxDescription}>
          {description}
        </ViaDescription>
      )}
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
  const labelId = useId();
  const { description } = options;
  const widgetLabel = labelValue(label, hideLabel);
  return (
    <ElementWrapper limitMaxWidth>
      {widgetLabel && (
        <ViaLabel className={styles.copyableLabel} id={labelId}>
          {widgetLabel}
        </ViaLabel>
      )}
      {description && (
        <ViaDescription className={styles.copyableDescription}>
          {description}
        </ViaDescription>
      )}
      <Copyable aria-labelledby={widgetLabel ? labelId : undefined}>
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
        <LeafyGreenBanner
          className={styles.banner}
          data-testid="error-banner"
          variant="danger"
        >
          {errors.join(", ")}
        </LeafyGreenBanner>
      )}
      {!!warnings && (
        <LeafyGreenBanner
          className={styles.banner}
          data-testid="warning-banner"
          variant="warning"
        >
          {warnings.join(", ")}
        </LeafyGreenBanner>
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

export const LeafyGreenDatePicker: React.FC<
  {
    options: {
      disableBefore?: Date;
      disableAfter?: Date;
    };
  } & SpruceWidgetProps
> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  readonly,
  value = "",
}) => {
  const {
    "data-testid": dataTestId = "date-picker",
    description,
    disableAfter,
    disableBefore,
    elementWrapperCSS,
    elementWrapperClassName,
  } = options;

  const isDisabled = disabled || readonly;
  const widgetLabel = labelValue(label, hideLabel);

  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <DatePicker
        data-testid={dataTestId}
        description={description}
        disabled={isDisabled}
        label={widgetLabel}
        max={disableAfter}
        min={disableBefore}
        onDateChange={(v) => onChange(v?.toUTCString())}
        value={new Date(value)}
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
