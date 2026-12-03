import { skipToken, useQuery } from "@apollo/client/react";
import { palette } from "@leafygreen-ui/palette";
import Chart from "react-google-charts";
import { useErrorToast } from "@evg-ui/lib/hooks";
import {
  MergeQueueStatsTrendQuery,
  MergeQueueStatsTrendQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS_TREND } from "gql/queries";

const { gray, green, red } = palette;

export const getPeriodLabel = (daysAgo: number) => {
  if (daysAgo === 0) {
    return "Last 24h";
  }
  return daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`;
};

interface TrendChartProps {
  projectIdentifier: string;
}

export const TrendChart: React.FC<TrendChartProps> = ({
  projectIdentifier,
}) => {
  const { data, error } = useQuery<
    MergeQueueStatsTrendQuery,
    MergeQueueStatsTrendQueryVariables
  >(
    MERGE_QUEUE_STATS_TREND,
    projectIdentifier ? { variables: { projectIdentifier } } : skipToken,
  );
  useErrorToast(error, "Error while fetching the merge queue trend");

  if (!data) {
    return null;
  }

  const dailyStats = data.project.mergeQueueDailyStats;

  return (
    <Chart
      chartType="ColumnChart"
      data={[
        ["Period", "Succeeded", "Failed", "Invalidated by upstream"],
        ...dailyStats.map((stats, i) => [
          getPeriodLabel(dailyStats.length - 1 - i),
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
};
