import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import { cx } from "@evg-ui/lib/utils/css";
import styles from "./AdminSettingsSkeleton.module.css";

const barsPerRow = [1, 2, 1, 0.5];

export const AdminSettingsSkeleton: React.FC = () => (
  <div className={styles.skeleton}>
    <Skeleton isLoading>
      {barsPerRow.map((bars, rowIndex) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={rowIndex}
          className={cx(styles.row, bars < 1 && styles.halfRow)}
        >
          {Array.from({ length: Math.max(bars, 1) }, (_, barIndex) => (
            <SkeletonWrapper key={barIndex}>
              <div className={styles.bar} />
            </SkeletonWrapper>
          ))}
        </div>
      ))}
    </Skeleton>
  </div>
);
