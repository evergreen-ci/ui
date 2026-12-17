import { ProgressCircle } from "@via-ds/components/progress-circle";
import { Text } from "@via-ds/components/typography";
import styles from "./FetchMoreLoader.module.css";

export const FetchMoreLoader: React.FC = () => (
  <div className={styles.loader} data-testid="fetch-more-loader">
    <ProgressCircle
      aria-label="Fetching more commits"
      className={styles.progressCircle}
      size="4xlarge"
    />
    <Text textStyle="description">Fetching…</Text>
  </div>
);
