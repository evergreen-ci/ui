import { useEffect, useMemo, useRef, useState } from "react";
import { ErrorSchemaBuilder, labelValue } from "@rjsf/utils";
import { DatePicker } from "@via-ds/components/date-picker";
import { Internationalized } from "@via-ds/components/internationalized";
import { TimeField } from "@via-ds/components/time-field";
import { Description, Label } from "@via-ds/components/typography";
import { useUserTimeZone } from "hooks/useUserTimeZone";
import ElementWrapper from "../ElementWrapper";
import styles from "./DateTimePicker.module.css";
import { SpruceWidgetProps } from "./types";
import { processErrors } from "./utils";

const { fromDate, getLocalTimeZone, toCalendarDate, toTime } =
  Internationalized;
const incompleteTimeError = "Enter a complete time.";

const zonedDate = (value: string | undefined, timezone: string) => {
  const date = new Date(value || 0);
  return Number.isNaN(date.getTime()) ? null : fromDate(date, timezone);
};

const timeErrors = (isIncomplete: boolean) =>
  new ErrorSchemaBuilder().setErrors(isIncomplete ? [incompleteTimeError] : [])
    .ErrorSchema;

const useTimeDraft = (
  current: Internationalized.ZonedDateTime | null,
  { id, onChange, value }: Pick<SpruceWidgetProps, "id" | "onChange" | "value">,
) => {
  const ref = useRef<HTMLDivElement>(null);
  const incomplete = useRef(false);
  const [isIncomplete, setIsIncomplete] = useState(false);
  const [draft, setDraft] = useState<{
    source: typeof current;
    time: Internationalized.Time | null;
    pendingDateValue?: string;
  }>(() => ({ source: current, time: current ? toTime(current) : null }));
  const time =
    draft.source === current ||
    (draft.pendingDateValue !== undefined && draft.pendingDateValue === value)
      ? draft.time
      : current && toTime(current);
  if (draft.source !== current) {
    setDraft({ source: current, time });
  }

  useEffect(() => {
    const field = ref.current;
    if (!field) return;

    const validateSegments = () => {
      const hasPlaceholder = !!field.querySelector(
        '[role="spinbutton"][data-placeholder]',
      );
      if (hasPlaceholder === incomplete.current) return;
      incomplete.current = hasPlaceholder;
      setIsIncomplete(hasPlaceholder);
      onChange(value, timeErrors(hasPlaceholder), id);
    };

    // React Aria skips onChange for partial drafts and when restoring the original time.
    const observer = new MutationObserver(validateSegments);
    observer.observe(field, {
      attributes: true,
      attributeFilter: ["data-placeholder"],
      subtree: true,
    });
    if (incomplete.current) validateSegments();
    return () => observer.disconnect();
  }, [id, onChange, time, value]);

  const handleChange = (
    nextTime: Pick<Internationalized.Time, "hour" | "minute"> | null,
  ) => {
    if (!nextTime) {
      setDraft({ source: current, time: null });
      incomplete.current = true;
      setIsIncomplete(true);
      onChange(value, timeErrors(true), id);
    } else if (current) {
      const updated = current.set({
        hour: nextTime.hour,
        minute: nextTime.minute,
      });
      if (!time) setDraft({ source: current, time: toTime(updated) });
      incomplete.current = false;
      setIsIncomplete(false);
      onChange(updated.toDate().toString(), timeErrors(false), id);
    }
  };

  const handleDateChange = (nextValue: string) => {
    if (incomplete.current) {
      // Keep the time draft when SpruceForm echoes a date edit.
      setDraft({ source: current, time, pendingDateValue: nextValue });
    }
    onChange(nextValue, timeErrors(incomplete.current), id);
  };

  return {
    ref,
    handleChange,
    handleDateChange,
    isIncomplete,
    time,
  };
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
  const timeDraft = useTimeDraft(current, { id, onChange, value });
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
      boundErrors.push(`Date must be on or after ${minValue.toString()}`);
    }
    if (maxValue && selectedDate.compare(maxValue) > 0) {
      boundErrors.push(`Date must be on or before ${maxValue.toString()}`);
    }
  }
  const { errors, hasError } = processErrors([
    ...(rawErrors ?? []).filter((error) => error !== incompleteTimeError),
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
            timeDraft.handleDateChange(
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
          ref={timeDraft.ref}
          aria-describedby={description ? `${id}-description` : undefined}
          aria-label={`${label} time`}
          className={styles.dateTimeField}
          data-testid="time-picker"
          errorMessage={
            timeDraft.isIncomplete ? incompleteTimeError : undefined
          }
          granularity="minute"
          hourCycle={24}
          isDisabled={isDisabled}
          isInvalid={timeDraft.isIncomplete}
          onBlur={() => onBlur?.(id, value)}
          onChange={timeDraft.handleChange}
          onFocus={() => onFocus?.(id, value)}
          value={timeDraft.time}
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
  const timezone = getLocalTimeZone();
  const current = useMemo(() => zonedDate(value, timezone), [value, timezone]);
  const timeDraft = useTimeDraft(current, { id, onChange, value });
  const widgetLabel = labelValue(label, hideLabel);
  const { errors, hasError } = processErrors([
    ...(rawErrors ?? []).filter((error) => error !== incompleteTimeError),
    ...(timeDraft.isIncomplete ? [incompleteTimeError] : []),
  ]);
  return (
    <ElementWrapper className={elementWrapperClassName} css={elementWrapperCSS}>
      <TimeField
        ref={timeDraft.ref}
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
        onChange={timeDraft.handleChange}
        onFocus={() => onFocus?.(id, value)}
        value={timeDraft.time}
      />
    </ElementWrapper>
  );
};
