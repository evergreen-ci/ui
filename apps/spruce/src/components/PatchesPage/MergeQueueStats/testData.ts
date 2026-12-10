import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";

export const projectIdentifier = "evergreen";

type DayStats = {
  succeeded: number;
  failed: number;
  invalidatedByUpstream: number;
};

const makeStatsMock = (
  days: number,
  stats: DayStats[],
): ApolloMock<MergeQueueStatsQuery, MergeQueueStatsQueryVariables> => ({
  request: {
    query: MERGE_QUEUE_STATS,
    variables: { projectIdentifier, days },
  },
  result: {
    data: {
      project: {
        __typename: "Project",
        id: projectIdentifier,
        mergeQueueStats: stats.map((s) => ({
          __typename: "MergeQueueStats" as const,
          ...s,
        })),
      },
    },
  },
});

const lastDay: DayStats = {
  succeeded: 12,
  failed: 3,
  invalidatedByUpstream: 2,
};

export const lastDayMock = makeStatsMock(1, [lastDay]);

export const trendMock = makeStatsMock(7, [
  ...Array.from({ length: 6 }, () => ({
    succeeded: 4,
    failed: 0,
    invalidatedByUpstream: 0,
  })),
  lastDay,
]);
