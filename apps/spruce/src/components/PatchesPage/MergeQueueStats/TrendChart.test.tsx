import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  render,
  screen,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  MergeQueueStatsTrendQuery,
  MergeQueueStatsTrendQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS_TREND } from "gql/queries";
import { TrendChart, getDayBoundaries } from "./TrendChart";

vi.mock("react-google-charts", () => ({
  default: ({ data }: { data: unknown[][] }) => (
    <pre data-testid="trend-chart">{JSON.stringify(data)}</pre>
  ),
}));

const now = new Date(2026, 11, 3, 15, 30);

describe("getDayBoundaries", () => {
  it("splits the last 7 days into calendar days ending now", () => {
    const days = getDayBoundaries(now);
    expect(days).toHaveLength(7);
    expect(days[0].start).toStrictEqual(new Date(2026, 10, 27));
    expect(days[0].end).toStrictEqual(new Date(2026, 10, 28));
    expect(days[6].start).toStrictEqual(new Date(2026, 11, 3));
    expect(days[6].end).toStrictEqual(now);
  });
});

describe("TrendChart", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("charts each day's stats", async () => {
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[trendMock]}>
        <TrendChart projectIdentifier="evergreen" />
      </MockedProvider>,
    );
    render(<Component />);
    await waitFor(() => {
      expect(screen.getByTestId("trend-chart")).toBeInTheDocument();
    });
    const rows = JSON.parse(screen.getByTestId("trend-chart").textContent!);
    expect(rows).toHaveLength(8);
    expect(rows[0]).toStrictEqual([
      "Day",
      "Succeeded",
      "Failed",
      "Invalidated by upstream",
    ]);
    expect(rows[1]).toStrictEqual(["Fri Nov 27", 0, 0, 0]);
    expect(rows[7]).toStrictEqual(["Thu Dec 3", 6, 1, 2]);
  });
});

const dayStats = (i: number) => ({
  __typename: "MergeQueueStats" as const,
  failed: i === 6 ? 1 : 0,
  invalidatedByUpstream: i === 6 ? 2 : 0,
  succeeded: i,
});

const trendMock: ApolloMock<
  MergeQueueStatsTrendQuery,
  MergeQueueStatsTrendQueryVariables
> = {
  request: {
    query: MERGE_QUEUE_STATS_TREND,
    variables: {
      projectIdentifier: "evergreen",
      ...Object.fromEntries(
        getDayBoundaries(now).flatMap(({ end, start }, i) => [
          [`s${i}`, start],
          [`e${i}`, end],
        ]),
      ),
    } as MergeQueueStatsTrendQueryVariables,
  },
  result: {
    data: {
      project: {
        __typename: "Project",
        id: "evergreen",
        d0: dayStats(0),
        d1: dayStats(1),
        d2: dayStats(2),
        d3: dayStats(3),
        d4: dayStats(4),
        d5: dayStats(5),
        d6: dayStats(6),
      },
    },
  },
};
