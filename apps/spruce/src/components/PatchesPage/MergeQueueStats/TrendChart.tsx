import { useMemo } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import { palette } from "@leafygreen-ui/palette";
import { addDays, format, startOfDay } from "date-fns";
import Chart from "react-google-charts";
import { useErrorToast } from "@evg-ui/lib/hooks";
import {
  MergeQueueStatsTrendQuery,
  MergeQueueStatsTrendQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS_TREND } from "gql/queries";

const { gray, green, red } = palette;

const NUM_DAYS = 7;

export const getDayBoundaries = (now: Date) => {
  const today = startOfDay(now);
  return Array.from({ length: NUM_DAYS }, (_, i) => {
    const start = addDays(today, i - (NUM_DAYS - 1));
    const end = i === NUM_DAYS - 1 ? now : addDays(start, 1);
    return { start, end };
  });
};

interface TrendChartProps {
  projectIdentifier: string;
}

export const TrendChart: React.FC<TrendChartProps> = ({
  projectIdentifier,
}) => {
  const days = useMemo(() => getDayBoundaries(new Date()), []);
  const variables = useMemo(
    () =>
      ({
        projectIdentifier,
        ...Object.fromEntries(
          days.flatMap(({ end, start }, i) => [
            [`s${i}`, start],
            [`e${i}`, end],
          ]),
        ),
      }) as MergeQueueStatsTrendQueryVariables,
    [days, projectIdentifier],
  );

  const { data, error } = useQuery<
    MergeQueueStatsTrendQuery,
    MergeQueueStatsTrendQueryVariables
  >(MERGE_QUEUE_STATS_TREND, projectIdentifier ? { variables } : skipToken);
  useErrorToast(error, "Error while fetching the merge queue trend");

  if (!data) {
    return null;
  }

  const { d0, d1, d2, d3, d4, d5, d6 } = data.project;
  const dayStats = [d0, d1, d2, d3, d4, d5, d6];

  return (
    <Chart
      chartType="ColumnChart"
      data={[
        ["Day", "Succeeded", "Failed", "Invalidated by upstream"],
        ...dayStats.map((stats, i) => [
          format(days[i].start, "EEE MMM d"),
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
