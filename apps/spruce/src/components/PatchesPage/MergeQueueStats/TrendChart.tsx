import { useRef } from "react";
import { palette } from "@leafygreen-ui/palette";
import { Chart } from "react-google-charts";
import { MergeQueueStatsQuery } from "gql/generated/types";
import { useDimensions } from "hooks/useDimensions";
import styles from "./index.module.css";

const { gray, green, red } = palette;

type MergeQueueDayStats =
  MergeQueueStatsQuery["project"]["mergeQueueStats"][number];

export const getPeriodLabel = (daysAgo: number) => {
  if (daysAgo === 0) {
    return "Last 24h";
  }
  return daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`;
};

interface TrendChartProps {
  days: MergeQueueDayStats[];
}

// Google Charts sizes itself once when it draws, so wait until the modal has
// laid out the wrapper and pass its real width. The fixed-height wrapper keeps
// the modal from collapsing in between.
export const TrendChart: React.FC<TrendChartProps> = ({ days }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useDimensions<HTMLDivElement>(ref);
  return (
    <div ref={ref} className={styles.trendChart}>
      {width > 0 && (
        <Chart
          chartType="ColumnChart"
          data={[
            ["Period", "Succeeded", "Failed", "Aborted"],
            ...days.map((stats, i) => [
              getPeriodLabel(days.length - 1 - i),
              stats.succeeded,
              stats.failed,
              stats.invalidatedByUpstream,
            ]),
          ]}
          height="320px"
          options={{
            colors: [green.dark1, red.base, gray.base],
            fontName: "Euclid Circular A",
            isStacked: true,
            legend: { position: "top" },
            vAxis: { minValue: 0, format: "0" },
          }}
          width={`${width}px`}
        />
      )}
    </div>
  );
};
