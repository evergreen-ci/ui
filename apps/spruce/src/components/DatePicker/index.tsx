import { type ComponentProps, useState } from "react";
import {
  Internationalized,
  DatePicker as ViaDatePicker,
} from "@via-ds/components";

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
  const [draftDate, setDraftDate] =
    useState<Internationalized.DateValue | null>(() => toCalendarDate(value));
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraftDate(toCalendarDate(value));
  }

  return (
    <ViaDatePicker
      {...props}
      maxValue={maxValue}
      minValue={minValue}
      onChange={(nextDate) => {
        setDraftDate(nextDate);
        if (nextDate && isSelectable(nextDate, minValue, maxValue)) {
          onChange(nextDate.toString());
        }
      }}
      value={draftDate}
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
