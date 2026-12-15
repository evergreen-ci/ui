import { useMemo, useState } from "react";
import { labelValue } from "@rjsf/utils";
import {
  DatePicker,
  Description,
  Internationalized,
  Label,
  TimeField,
} from "@via-ds/components";
import { useUserTimeZone } from "hooks/useUserTimeZone";
import ElementWrapper from "../ElementWrapper";
import styles from "./DateTimePicker.module.css";
import { SpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

const { fromDate, getLocalTimeZone, toCalendarDate, toTime } =
  Internationalized;

const zonedDate = (value: string | undefined, timezone: string) => {
  const date = new Date(value || 0);
  return Number.isNaN(date.getTime()) ? null : fromDate(date, timezone);
};

export const DateTimePicker: React.FC<
  SpruceWidgetProps & { options: { disableBefore?: Date; disableAfter?: Date } }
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
    description,
    disableAfter,
    disableBefore,
    elementWrapperCSS,
    elementWrapperClassName,
    showLabel,
  } = options;
  const shouldShowLabel = showLabel ?? !hideLabel;
  const widgetLabel = labelValue(label, !shouldShowLabel);
  const timezone = useUserTimeZone() || getLocalTimeZone();
  const incoming = useMemo(() => {
    const current = zonedDate(value, timezone);
    return { current, date: current ? toCalendarDate(current) : null };
  }, [value, timezone]);
  const { current } = incoming;
  const [draft, setDraft] = useState(() => ({
    source: incoming,
    date: incoming.date,
  }));
  const selectedDate = draft.source === incoming ? draft.date : incoming.date;
  const minValue = disableBefore
    ? toCalendarDate(fromDate(disableBefore, "UTC"))
    : undefined;
  const maxValue = disableAfter
    ? toCalendarDate(fromDate(disableAfter, "UTC"))
    : undefined;
  const isDisabled = disabled || readonly;
  const boundErrors: string[] = [];
  if (selectedDate && selectedDate.year >= 1000) {
    if (minValue && selectedDate.compare(minValue) < 0) {
      boundErrors.push(`Date must be after ${minValue.toString()}`);
    }
    if (maxValue && selectedDate.compare(maxValue) > 0) {
      boundErrors.push(`Date must be before ${maxValue.toString()}`);
    }
  }
  const { errors, hasError } = processErrors([
    ...(rawErrors ?? []),
    ...boundErrors,
  ]);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      {shouldShowLabel && (
        <Label id={`${id}-label`} isDisabled={isDisabled}>
          {widgetLabel}
        </Label>
      )}
      {description && (
        <Description id={`${id}-description`}>{description}</Description>
      )}
      <div className={styles.dateTimeContainer}>
        <DatePicker
          aria-describedby={description ? `${id}-description` : undefined}
          aria-label={`${label} date`}
          className={styles.dateTimeField}
          data-testid="date-picker"
          errorMessage={errors.join(", ")}
          firstDayOfWeek="mon"
          id={id}
          isDateUnavailable={(date) =>
            !!(
              (minValue && date.compare(minValue) < 0) ||
              (maxValue && date.compare(maxValue) > 0)
            )
          }
          isDisabled={isDisabled}
          isInvalid={hasError}
          onBlur={() => onBlur?.(id, value)}
          onChange={(date) => {
            setDraft({
              source: incoming,
              date: date ? toCalendarDate(date) : null,
            });
            if (!date || !current || date.year < 1000) return;
            onChange(
              current
                .set({
                  year: date.year,
                  month: date.month,
                  day: date.day,
                  second: 0,
                  millisecond: 0,
                })
                .toDate()
                .toString(),
            );
          }}
          onFocus={() => onFocus?.(id, value)}
          value={selectedDate}
        />
        <TimeField
          aria-describedby={description ? `${id}-description` : undefined}
          aria-label={`${label} time`}
          className={styles.dateTimeField}
          data-testid="time-picker"
          granularity="minute"
          hourCycle={24}
          isDisabled={isDisabled}
          onBlur={() => onBlur?.(id, value)}
          onChange={(time) => {
            if (time && current) {
              onChange(
                current
                  .set({ hour: time.hour, minute: time.minute })
                  .toDate()
                  .toString(),
              );
            }
          }}
          onFocus={() => onFocus?.(id, value)}
          value={current ? toTime(current) : null}
        />
      </div>
    </ElementWrapper>
  );
};

export const TimePicker: React.FC<SpruceWidgetProps> = ({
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
    "data-testid": dataTestId = "time-picker",
    description,
    elementWrapperCSS,
    elementWrapperClassName,
  } = options;
  const current = zonedDate(value, getLocalTimeZone());
  const widgetLabel = labelValue(label, hideLabel);
  const { errors, hasError } = processErrors(rawErrors ?? []);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <TimeField
        aria-label={widgetLabel ? undefined : options.ariaLabel || label}
        data-testid={dataTestId}
        description={description}
        errorMessage={errors.join(", ")}
        granularity="minute"
        hourCycle={24}
        id={id}
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        label={widgetLabel}
        onBlur={() => onBlur?.(id, value)}
        onChange={(time) => {
          if (time && current) {
            onChange(
              current
                .set({ hour: time.hour, minute: time.minute })
                .toDate()
                .toString(),
            );
          }
        }}
        onFocus={() => onFocus?.(id, value)}
        value={current ? toTime(current) : null}
      />
    </ElementWrapper>
  );
};
