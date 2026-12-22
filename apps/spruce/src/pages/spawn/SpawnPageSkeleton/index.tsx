import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import {
  HeaderCell,
  HeaderRow,
  Table,
  TableBody,
  TableHead,
} from "@via-ds/components/table";
import { Text } from "@via-ds/components/typography";
import styles from "./index.module.css";

const NUM_COLUMNS = 4;
const NUM_ROWS = 5;

const SpawnPageSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading"
    data-testid="spawn-page-skeleton"
    role="status"
  >
    <Skeleton isLoading>
      <SkeletonWrapper>
        <div className={styles.header} />
      </SkeletonWrapper>
      <SkeletonWrapper>
        <div className={styles.button} />
      </SkeletonWrapper>
      <Table
        className={styles.table}
        numSkeletonColumns={NUM_COLUMNS}
        numSkeletonRows={NUM_ROWS}
      >
        <TableHead>
          <HeaderRow>
            {Array.from({ length: NUM_COLUMNS }, (_, index) => (
              <HeaderCell key={index}>
                <Text>Loading</Text>
              </HeaderCell>
            ))}
          </HeaderRow>
        </TableHead>
        <TableBody />
      </Table>
    </Skeleton>
  </div>
);
export default SpawnPageSkeleton;
