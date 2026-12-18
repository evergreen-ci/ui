import { Badge, BadgeVariant } from "@via-ds/components/badge";
import { useDateFormat } from "hooks";
import styles from "./index.module.css";

interface DateSeparatorProps {
  date: Date;
}
const DateSeparator: React.FC<DateSeparatorProps> = ({ date }) => {
  const getDateCopy = useDateFormat();
  return (
    <div className={styles.container} data-testid="horizontal-date-separator">
      <Badge variant={BadgeVariant.Status}>
        {getDateCopy(date, {
          dateOnly: true,
        })}
      </Badge>
      <div className={styles.dashedLine} />
    </div>
  );
};

export default DateSeparator;
