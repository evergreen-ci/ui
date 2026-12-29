import { Internationalized } from "@via-ds/components/internationalized";
import { Size } from "@via-ds/components/types";
import { StringMap } from "@evg-ui/lib/types/utils";
import { DatePicker } from "components/DatePicker";
import { isProduction } from "utils/environmentVariables";
import styles from "./index.module.css";

const { getLocalTimeZone, today } = Internationalized;

interface DateFilterProps {
  dataProps?: StringMap;
  onChange: (v: string) => void;
  showLabel?: boolean;
  size?: Size;
  value: string;
}

export const DateFilter: React.FC<DateFilterProps> = ({
  dataProps,
  onChange,
  showLabel = false,
  size,
  value,
}) => {
  const maxDate = today(getLocalTimeZone());
  // Testing environments should not have a minimum date restriction due to static test data.
  const minDate = isProduction()
    ? maxDate.subtract({ years: 1, days: 1 })
    : undefined;

  return (
    <DatePicker
      aria-label="Go to date"
      className={
        size === Size.Small
          ? `${styles.datePicker} ${styles.small}`
          : styles.datePicker
      }
      data-testid="date-picker"
      firstDayOfWeek="mon"
      label={showLabel ? "Go to Date" : undefined}
      maxValue={maxDate}
      minValue={minDate}
      onChange={onChange}
      size={size}
      value={value}
      {...dataProps}
    />
  );
};
