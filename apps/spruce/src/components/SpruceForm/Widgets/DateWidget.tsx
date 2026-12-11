import { useMemo, useState } from "react";
import { labelValue } from "@rjsf/utils";
import { DatePicker, Description, Internationalized } from "@via-ds/components";
import ElementWrapper from "../ElementWrapper";
import styles from "./DateWidget.module.css";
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
  const minValue = calendarDate(disableBefore);
  const maxValue = calendarDate(disableAfter);
  const incoming = useMemo(() => ({ date: calendarDate(value) }), [value]);
  const [draft, setDraft] = useState(() => ({
    source: incoming,
    date: incoming.date,
  }));
  const selectedDate = draft.source === incoming ? draft.date : incoming.date;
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
    <ElementWrapper
      className={elementWrapperClassName}
      css={elementWrapperCSS}
      limitMaxWidth
    >
      <DatePicker
        aria-describedby={
          hasError && description ? `${id}-description` : undefined
        }
        aria-label={widgetLabel ? undefined : options.ariaLabel || label}
        className={styles.datePicker}
        data-testid={dataTestId}
        description={hasError ? undefined : description}
        errorMessage={errors.join(", ")}
        firstDayOfWeek="mon"
        id={id}
        isDateUnavailable={(date) =>
          !!(
            (minValue && date.compare(minValue) < 0) ||
            (maxValue && date.compare(maxValue) > 0)
          )
        }
        isDisabled={disabled || readonly}
        isInvalid={hasError}
        label={widgetLabel}
        onBlur={() => onBlur?.(id, value)}
        onChange={(date) => {
          setDraft({
            source: incoming,
            date: date ? toCalendarDate(date) : null,
          });
          if (date && date.year < 1000) {
            return;
          }
          onChange(date?.toDate("UTC").toUTCString());
        }}
        onFocus={() => onFocus?.(id, value)}
        value={selectedDate}
      />
      {hasError && description && (
        <Description id={`${id}-description`}>{description}</Description>
      )}
    </ElementWrapper>
  );
};
