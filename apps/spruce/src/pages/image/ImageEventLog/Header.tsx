import { Disclaimer, H4 } from "@via-ds/components/typography";
import { useDateFormat } from "hooks";
import styles from "./Header.module.css";

interface HeaderProps {
  amiBefore: string;
  amiAfter: string;
  timestamp: Date;
}

export const Header: React.FC<HeaderProps> = ({
  amiAfter,
  amiBefore,
  timestamp,
}) => {
  const getDateCopy = useDateFormat();

  return (
    <div className={styles.header}>
      <H4 data-testid="event-log-timestamp" elementType="h3">
        {getDateCopy(timestamp)}
      </H4>
      <Disclaimer data-testid="event-log-ami">
        AMI changed from {amiBefore} to {amiAfter}
      </Disclaimer>
    </div>
  );
};
