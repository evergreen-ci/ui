import { Skeleton, SkeletonWrapper } from "@via-ds/components/skeleton";
import { Chart } from "react-google-charts";
import styles from "./index.module.css";
import { GanttChartData } from "./types";

const CHART_ROW_HEIGHT_IN_PIXELS = 42;
const MINIMUM_CHART_HEIGHT_IN_PIXELS = 400;
const DEFAULT_LABEL_MAX_WIDTH = 300;
const CHARACTER_WIDTH = 8;
const SKELETON_LINE_COUNT = 5;

interface Props {
  data: GanttChartData;
  loading?: boolean;
  onRowClick?: (rowId: string) => void;
}

const GanttChart: React.FC<Props> = ({ data, loading = false, onRowClick }) => {
  if (loading) {
    return (
      <Skeleton isLoading>
        {Array.from({ length: SKELETON_LINE_COUNT }, (_, index) => (
          <SkeletonWrapper key={index}>
            <div className={styles.skeletonLine} />
          </SkeletonWrapper>
        ))}
      </Skeleton>
    );
  }

  if (!data || data.length === 1) {
    return (
      <div className={styles.container}>
        <p>No data available</p>
      </div>
    );
  }

  const labelMaxWidth = data.reduce((acc: number, row) => {
    let labelWidth = DEFAULT_LABEL_MAX_WIDTH;
    if (row[1] && typeof row[1] === "string") {
      labelWidth = row[1].length * CHARACTER_WIDTH;
    }
    return Math.max(acc, labelWidth);
  }, DEFAULT_LABEL_MAX_WIDTH);

  return (
    <Chart
      chartEvents={[
        {
          eventName: "select",
          callback: ({ chartWrapper }) => {
            const chart = chartWrapper?.getChart();
            const selection = chart?.getSelection();

            if (selection && selection.length > 0 && onRowClick) {
              const selectedItem = selection[0];
              const rowIndex = selectedItem.row;
              const selectedId = chartWrapper
                ?.getDataTable()
                ?.getValue(rowIndex, 0) as string;

              onRowClick(selectedId);
            }
          },
        },
      ]}
      chartType="Gantt"
      data={data}
      height={Math.max(
        data.length * CHART_ROW_HEIGHT_IN_PIXELS,
        MINIMUM_CHART_HEIGHT_IN_PIXELS,
      )}
      options={{
        timeline: {
          groupByRowLabel: false,
          showRowLabels: false,
        },

        gantt: {
          criticalPathEnabled: false,
          labelMaxWidth: labelMaxWidth,
          labelStyle: {
            fontName: "Euclid Circular A",
            fontSize: 14,
          },
          // Google Charts only accepts hex palette colors: --via-color-green-500 and --via-color-neutral-900.
          palette: [
            {
              dark: "#00A35C",
              light: "#00A35C",
              color: "#001E2B",
            },
          ],
        },
      }}
      width="100%"
    />
  );
};

export default GanttChart;
