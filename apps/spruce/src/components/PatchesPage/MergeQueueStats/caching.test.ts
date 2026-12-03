import { cache } from "gql/client/cache";
import { MergeQueueStatsQuery } from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";

const variables = { projectIdentifier: "evergreen" };

const makeResult = (
  computedAt: string,
  succeeded: number,
): MergeQueueStatsQuery => ({
  project: {
    __typename: "Project",
    id: "evergreen",
    mergeQueueDailyStats: {
      __typename: "MergeQueueDailyStats",
      computedAt: new Date(computedAt),
      days: [
        {
          __typename: "MergeQueueDayStats",
          failed: 0,
          invalidatedByUpstream: 0,
          succeeded,
        },
      ],
    },
  },
});

const writeAndRead = (result: MergeQueueStatsQuery) => {
  cache.writeQuery({ query: MERGE_QUEUE_STATS, variables, data: result });
  return cache.readQuery<MergeQueueStatsQuery>({
    query: MERGE_QUEUE_STATS,
    variables,
  })?.project.mergeQueueDailyStats.days[0].succeeded;
};

describe("mergeMergeQueueDailyStats", () => {
  beforeEach(async () => {
    await cache.reset();
  });

  it("stores the first result", () => {
    expect(writeAndRead(makeResult("2026-12-03T10:00:00Z", 1))).toBe(1);
  });

  it("replaces the stats with newer ones", () => {
    writeAndRead(makeResult("2026-12-03T10:00:00Z", 1));
    expect(writeAndRead(makeResult("2026-12-03T10:00:30Z", 2))).toBe(2);
  });

  it("keeps the existing stats when the incoming ones are older", () => {
    writeAndRead(makeResult("2026-12-03T10:00:30Z", 2));
    expect(writeAndRead(makeResult("2026-12-03T10:00:00Z", 1))).toBe(2);
  });
});
