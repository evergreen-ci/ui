import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import styles from "./FormSkeleton.module.css";

const NUM_BARS = 4;

export const FormSkeleton: React.FC = () => (
  <div
    aria-busy="true"
    aria-label="Loading"
    className={styles.skeleton}
    role="status"
  >
    <Skeleton isLoading>
      {Array.from({ length: NUM_BARS }, (_, index) => (
        <SkeletonWrapper key={index}>
          <div className={styles.bar} />
        </SkeletonWrapper>
      ))}
    </Skeleton>
  </div>
);
