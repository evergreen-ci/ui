import { Skeleton } from "@via-ds/components/skeleton";
import { Table, TableBody } from "@via-ds/components/table";
import { Body, H2 } from "@via-ds/components/typography";
import {
  PageContent,
  PageLayout,
  PageSider,
  PageWrapper,
  SiderCard,
} from "components/styles";
import styles from "./PatchAndTaskFullPageLoad.module.css";

const NUM_TABLE_COLUMNS = 4;

const LoadingList: React.FC<{ numItems: number }> = ({ numItems }) => (
  <div className={styles.loadingList}>
    {Array.from({ length: numItems }, (_, index) => (
      <Body key={index}>Loading details</Body>
    ))}
  </div>
);

export const PatchAndTaskFullPageLoad: React.FC = () => (
  <PageWrapper>
    <Skeleton isLoading>
      <Body className={styles.breadcrumbSkeleton}>Loading breadcrumbs</Body>
      <H2>Loading page title</H2>
      <PageLayout className={styles.pageLayout} hasSider>
        <PageSider>
          <SiderCard>
            <LoadingList numItems={3} />
          </SiderCard>
          <SiderCard>
            <LoadingList numItems={3} />
          </SiderCard>
        </PageSider>
        <PageContent>
          <Table numSkeletonColumns={NUM_TABLE_COLUMNS} numSkeletonRows={10}>
            <TableBody />
          </Table>
        </PageContent>
      </PageLayout>
    </Skeleton>
  </PageWrapper>
);
