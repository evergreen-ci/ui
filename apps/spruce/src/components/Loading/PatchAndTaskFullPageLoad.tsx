import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import {
  HeaderCell,
  HeaderRow,
  Table,
  TableBody,
  TableHead,
} from "@via-ds/components/table";
import {
  PageContent,
  PageLayout,
  PageSider,
  PageWrapper,
  SiderCard,
} from "components/styles";
import styles from "./PatchAndTaskFullPageLoad.module.css";

const NUM_TABLE_COLUMNS = 4;
const SIDER_LINES = [
  { key: "line-1", width: "100%" },
  { key: "line-2", width: "75%" },
  { key: "line-3", width: "50%" },
  { key: "line-4", width: "100%" },
  { key: "line-5", width: "75%" },
];

const SkeletonBlock: React.FC<{
  className: string;
  width: string;
}> = ({ className, width }) => (
  <SkeletonWrapper>
    <div className={className} style={{ width }} />
  </SkeletonWrapper>
);

const SiderCardSkeleton: React.FC = () => (
  <SiderCard>
    <div className={styles.siderLines}>
      {SIDER_LINES.map(({ key, width }) => (
        <SkeletonBlock key={key} className={styles.line} width={width} />
      ))}
    </div>
  </SiderCard>
);

export const PatchAndTaskFullPageLoad: React.FC = () => (
  <PageWrapper>
    <Skeleton isLoading>
      <SkeletonBlock className={styles.breadcrumb} width="272px" />
      <SkeletonBlock className={styles.title} width="550px" />
      <PageLayout className={styles.pageLayout} hasSider>
        <PageSider>
          <SiderCardSkeleton />
          <SiderCardSkeleton />
        </PageSider>
        <PageContent>
          <Table numSkeletonColumns={NUM_TABLE_COLUMNS} numSkeletonRows={20}>
            <TableHead>
              <HeaderRow>
                {Array.from({ length: NUM_TABLE_COLUMNS }, (_, index) => (
                  <HeaderCell
                    key={index}
                    style={{ inlineSize: `${100 / NUM_TABLE_COLUMNS}%` }}
                  />
                ))}
              </HeaderRow>
            </TableHead>
            <TableBody />
          </Table>
        </PageContent>
      </PageLayout>
    </Skeleton>
  </PageWrapper>
);
