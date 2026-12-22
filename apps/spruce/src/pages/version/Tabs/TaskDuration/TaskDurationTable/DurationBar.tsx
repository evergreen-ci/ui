import { Description } from "@via-ds/components/typography";
import {
  mapTaskStatusToUmbrellaStatus,
  mapTaskToBarchartColor,
} from "constants/task";
import styles from "./TaskDurationTable.module.css";

interface DurationBarProps {
  label: React.ReactNode;
  maxTimeTaken: number;
  status: string;
  timeTaken: number;
}

export const DurationBar: React.FC<DurationBarProps> = ({
  label,
  maxTimeTaken,
  status,
  timeTaken,
}) => {
  const barWidth = calculateBarWidth(timeTaken, maxTimeTaken);
  const barColor =
    // @ts-expect-error: FIXME. This comment was added by an automated script.
    mapTaskToBarchartColor[mapTaskStatusToUmbrellaStatus[status]];
  return (
    <div className={styles.duration}>
      <div
        className={styles.bar}
        style={{ backgroundColor: barColor, width: barWidth }}
      />
      <Description title={`${timeTaken / 1000}s`}>{label}</Description>
    </div>
  );
};

const calculateBarWidth = (value: number, max: number) =>
  max ? `${(value / max) * 100}%` : "0%";
