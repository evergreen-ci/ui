import { labelValue } from "@rjsf/utils";
import { DatePicker, Internationalized } from "@via-ds/components";
import ElementWrapper from "../ElementWrapper";
import { SpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

const { fromDate, toCalendarDate } = Internationalized;

const calendarDate = (value?: string | Date) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : toCalendarDate(fromDate(date, "UTC"));
};

export const DateWidget: React.FC<
  SpruceWidgetProps & {
    options: { disableBefore?: Date; disableAfter?: Date };
  }
> = ({
  disabled,
  hideLabel,
  id,
  label,
  onBlur,
  onChange,
  onFocus,
  options,
  rawErrors,
  readonly,
  value,
}) => {
  const {
    "data-testid": dataTestId = "date-picker",
    description,
    disableAfter,
    disableBefore,
    elementWrapperCSS,
    elementWrapperClassName,
  } = options;
  const widgetLabel = labelValue(label, hideLabel);
  const { errors, hasError } = processErrors(rawErrors ?? []);
  const minValue = calendarDate(disableBefore);
  const maxValue = calendarDate(disableAfter);
  return (
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <DatePicker
        aria-label={widgetLabel ? undefined : options.ariaLabel || label}
        data-testid={dataTestId}
        description={description}
        errorMessage={errors.join(", ")}
        id={id}
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        label={widgetLabel}
        maxValue={maxValue ?? undefined}
        minValue={minValue ?? undefined}
        onBlur={() => onBlur?.(id, value)}
        onChange={(date) => {
          if (
            date &&
            (date.year < 1000 ||
              (minValue && date.compare(minValue) < 0) ||
              (maxValue && date.compare(maxValue) > 0))
          ) {
            return;
          }
          onChange(date?.toDate("UTC").toUTCString());
        }}
        onFocus={() => onFocus?.(id, value)}
        value={calendarDate(value)}
      />
    </ElementWrapper>
  );
};
