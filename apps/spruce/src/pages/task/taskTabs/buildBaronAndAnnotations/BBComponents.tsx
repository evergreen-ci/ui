import { Text } from "@via-ds/components/typography";
import styles from "./BBComponents.module.css";

export const TicketsTitle: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <Text className={styles.ticketsTitle} elementType="h4" textStyle="subtitle">
    {children}
  </Text>
);

export const ButtonWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className={styles.buttonWrapper}>{children}</div>;
