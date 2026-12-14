import { useEffect, useMemo, useRef, useState } from "react";
import { ErrorSchemaBuilder, labelValue } from "@rjsf/utils";
import { DatePicker, Description, Internationalized } from "@via-ds/components";
import ElementWrapper from "../ElementWrapper";
import styles from "./DateWidget.module.css";
import { SpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

const { fromDate, toCalendarDate } = Internationalized;
const incompleteDateError = "Enter a complete date.";
const MIN_COMPLETE_YEAR = 1000;
const minDateError = (date: Internationalized.CalendarDate) =>
  `Date must be on or after ${date.toString()}`;
const maxDateError = (date: Internationalized.CalendarDate) =>
  `Date must be on or before ${date.toString()}`;

const calendarDate = (value?: string | Date) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : toCalendarDate(fromDate(date, "UTC"));
};

const getDateErrors = (
  date: Internationalized.CalendarDate | null,
  minValue: Internationalized.CalendarDate | null,
  maxValue: Internationalized.CalendarDate | null,
) => {
  const errors: string[] = [];
  if (date && date.year >= MIN_COMPLETE_YEAR) {
    if (minValue && date.compare(minValue) < 0) {
      errors.push(minDateError(minValue));
    }
    if (maxValue && date.compare(maxValue) > 0) {
      errors.push(maxDateError(maxValue));
    }
  }
  return errors;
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
  const minValue = useMemo(() => calendarDate(disableBefore), [disableBefore]);
  const maxValue = useMemo(() => calendarDate(disableAfter), [disableAfter]);
  const incoming = useMemo(() => ({ date: calendarDate(value) }), [value]);
  const [draft, setDraft] = useState<{
    source: typeof incoming;
    date: Internationalized.CalendarDate | null;
  }>();
  const selectedDate = draft?.source === incoming ? draft.date : incoming.date;
  const pickerRef = useRef<HTMLDivElement>(null);
  const previousIncoming = useRef(incoming);
  useEffect(() => {
    if (previousIncoming.current !== incoming) {
      const previousErrors = getDateErrors(
        previousIncoming.current.date,
        minValue,
        maxValue,
      );
      previousIncoming.current = incoming;
      if (
        rawErrors?.some(
          (error) =>
            error === incompleteDateError || previousErrors.includes(error),
        )
      ) {
        const nextErrors = getDateErrors(incoming.date, minValue, maxValue);
        onChange(
          value,
          new ErrorSchemaBuilder().setErrors(nextErrors).ErrorSchema,
          id,
        );
      }
    }
  }, [id, incoming, maxValue, minValue, onChange, rawErrors, value]);

  useEffect(() => {
    const picker = pickerRef.current;
    if (!picker) return;
    // React Aria skips onChange when a segment is cleared or restored to its original value.
    const observer = new MutationObserver(() => {
      const segments = Array.from(
        picker.querySelectorAll('[role="spinbutton"]'),
      );
      if (!segments.length) return;
      const blankSegments = segments.filter((segment) =>
        segment.hasAttribute("data-placeholder"),
      );
      if (blankSegments.length === segments.length) {
        onChange(
          undefined,
          new ErrorSchemaBuilder().setErrors([]).ErrorSchema,
          id,
        );
      } else if (blankSegments.length) {
        onChange(
          value,
          new ErrorSchemaBuilder().setErrors([incompleteDateError]).ErrorSchema,
          id,
        );
      } else if (
        rawErrors?.includes(incompleteDateError) &&
        selectedDate &&
        selectedDate.year >= MIN_COMPLETE_YEAR
      ) {
        const dateErrors = getDateErrors(selectedDate, minValue, maxValue);
        onChange(
          value,
          new ErrorSchemaBuilder().setErrors(dateErrors).ErrorSchema,
          id,
        );
      }
    });
    observer.observe(picker, {
      attributes: true,
      attributeFilter: ["data-placeholder"],
      subtree: true,
    });
    return () => observer.disconnect();
  }, [id, maxValue, minValue, onChange, rawErrors, selectedDate, value]);
  const boundErrors = getDateErrors(selectedDate, minValue, maxValue);
  const { errors, hasError } = processErrors([
    ...(rawErrors ?? []).filter(
      (error) =>
        !(
          (minValue && error === minDateError(minValue)) ||
          (maxValue && error === maxDateError(maxValue))
        ),
    ),
    ...boundErrors,
  ]);
  return (
    <ElementWrapper
      ref={pickerRef}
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
          if (date && date.year < MIN_COMPLETE_YEAR) {
            onChange(
              value,
              new ErrorSchemaBuilder().setErrors([incompleteDateError])
                .ErrorSchema,
              id,
            );
            return;
          }
          const dateErrors = getDateErrors(
            date ? toCalendarDate(date) : null,
            minValue,
            maxValue,
          );
          onChange(
            date?.toDate("UTC").toUTCString(),
            new ErrorSchemaBuilder().setErrors(dateErrors).ErrorSchema,
            id,
          );
        }}
        onFocus={() => onFocus?.(id, value)}
        validationBehavior="aria"
        value={selectedDate}
      />
      {hasError && description && (
        <Description id={`${id}-description`}>{description}</Description>
      )}
    </ElementWrapper>
  );
};
