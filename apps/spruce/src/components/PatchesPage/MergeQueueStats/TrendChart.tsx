import { palette } from "@leafygreen-ui/palette";
import Chart from "react-google-charts";
import { MergeQueueStatsQuery } from "gql/generated/types";

const { gray, green, red } = palette;

type MergeQueueDayStats =
  MergeQueueStatsQuery["project"]["mergeQueueDailyStats"]["days"][number];

export const getPeriodLabel = (daysAgo: number) => {
  if (daysAgo === 0) {
    return "Last 24h";
  }
  return daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`;
};

interface TrendChartProps {
  days: MergeQueueDayStats[];
}

export const TrendChart: React.FC<TrendChartProps> = ({ days }) => (
  <Chart
    chartType="ColumnChart"
    data={[
      ["Period", "Succeeded", "Failed", "Invalidated by upstream"],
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
    width="100%"
  />
);
