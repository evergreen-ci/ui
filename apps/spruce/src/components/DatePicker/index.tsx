import { type ComponentProps, useMemo, useState } from "react";
import { DatePicker as ViaDatePicker } from "@via-ds/components/date-picker";
import { Internationalized } from "@via-ds/components/internationalized";

const { parseDate } = Internationalized;

interface DatePickerProps extends Omit<
  ComponentProps<typeof ViaDatePicker>,
  "onChange" | "value"
> {
  onChange: (value: string) => void;
  value: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  maxValue,
  minValue,
  onChange,
  value,
  ...props
}) => {
  // Keep partial and out-of-range input visible without sending it upstream.
  const incoming = useMemo(() => ({ date: toCalendarDate(value) }), [value]);
  const [draft, setDraft] = useState<{
    source: typeof incoming;
    date: Internationalized.DateValue | null;
  }>();

  return (
    <ViaDatePicker
      {...props}
      maxValue={maxValue}
      minValue={minValue}
      onChange={(nextDate) => {
        setDraft({ source: incoming, date: nextDate });
        if (nextDate && isSelectable(nextDate, minValue, maxValue)) {
          onChange(nextDate.toString());
        }
      }}
      value={draft?.source === incoming ? draft.date : incoming.date}
    />
  );
};

const isSelectable = (
  date: Internationalized.DateValue,
  min: Internationalized.DateValue | null | undefined,
  max: Internationalized.DateValue | null | undefined,
) =>
  date.year >= MIN_COMPLETE_YEAR &&
  (max === null || max === undefined || date.compare(max) <= 0) &&
  (min === null || min === undefined || date.compare(min) >= 0);

const MIN_COMPLETE_YEAR = 1000;

const toCalendarDate = (
  value: string,
): Internationalized.CalendarDate | null => {
  try {
    return parseDate(value);
  } catch {
    return null;
  }
};
