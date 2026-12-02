import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import { cx } from "@evg-ui/lib/utils/css";
import styles from "./AdminSettingsSkeleton.module.css";

type Variant = "form" | "paragraph";

const rowsByVariant: Record<Variant, number[]> = {
  form: [1, 2, 1, 0.5],
  paragraph: [1, 1, 0.5],
};

interface AdminSettingsSkeletonProps {
  "data-testid": string;
  variant: Variant;
}

export const AdminSettingsSkeleton: React.FC<AdminSettingsSkeletonProps> = ({
  "data-testid": dataTestId,
  variant,
}) => (
  <div
    className={cx(styles.skeleton, styles[variant])}
    data-testid={dataTestId}
  >
    <Skeleton isLoading>
      {rowsByVariant[variant].map((bars, rowIndex) => (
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
