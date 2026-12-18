import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { toZonedTime } from "date-fns-tz";
import styles from "./index.module.css";

export const DATE_SEPARATOR_WIDTH = 12;

export const timelineSquareClassName = styles.square;

interface DateSeparatorProps {
  date: Date;
  timezone?: string;
}
const DateSeparator: React.FC<DateSeparatorProps> = ({ date, timezone }) => {
  const zonedTime = timezone ? toZonedTime(date, timezone) : new Date(date);
  const formattedDate = zonedTime.toLocaleDateString("en-US", {
    month: "numeric",
    day: "2-digit",
  });
  const dateString = formattedDate || "";
  return (
    <div
      aria-label="Date Separator for Task Timeline"
      className={styles.container}
      data-testid="date-separator"
    >
      <Badge className={styles.badge} variant={BadgeVariant.Status}>
        {dateString}
      </Badge>
      <div className={styles.dot} />
      <div className={styles.line} />
    </div>
  );
};

export default DateSeparator;
