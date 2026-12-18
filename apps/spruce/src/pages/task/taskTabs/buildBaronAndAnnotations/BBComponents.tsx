import { Text } from "@via-ds/components/typography";
import { cx } from "@evg-ui/lib/utils/css";
import styles from "./BBComponents.module.css";

interface TicketsTitleProps {
  children: React.ReactNode;
  margin?: boolean;
}

export const TicketsTitle: React.FC<TicketsTitleProps> = ({
  children,
  margin,
}) => (
  <Text
    className={cx(styles.ticketsTitle, margin && styles.ticketsTitleMargin)}
    elementType="h4"
    textStyle="subtitle"
  >
    {children}
  </Text>
);

export const ButtonWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className={styles.buttonWrapper}>{children}</div>;
