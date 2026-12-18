import { Skeleton } from "@via-ds/components/skeleton";
import { Text } from "@via-ds/components/typography";
import styles from "./LogSkeleton.module.css";

const NUM_LINES = 5;

export const LogSkeleton: React.FC = () => (
  <Skeleton isLoading>
    <div
      aria-busy="true"
      aria-label="Loading logs"
      className={styles.skeleton}
      role="status"
    >
      {Array.from({ length: NUM_LINES }, (_, index) => (
        <Text key={index} aria-hidden="true">
          Log line
        </Text>
      ))}
    </div>
  </Skeleton>
);
