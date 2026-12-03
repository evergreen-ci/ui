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
import { TrendChart } from "./TrendChart";

vi.mock("react-google-charts", () => ({
  default: ({ data }: { data: unknown[][] }) => (
    <pre data-testid="trend-chart">{JSON.stringify(data)}</pre>
  ),
}));

describe("TrendChart", () => {
  it("charts each period oldest first", async () => {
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
    expect(rows).toStrictEqual([
      ["Period", "Succeeded", "Failed", "Invalidated by upstream"],
      ["2 days ago", 4, 0, 0],
      ["1 day ago", 5, 1, 0],
      ["Last 24h", 6, 1, 2],
    ]);
  });
});

const trendMock: ApolloMock<
  MergeQueueStatsTrendQuery,
  MergeQueueStatsTrendQueryVariables
> = {
  request: {
    query: MERGE_QUEUE_STATS_TREND,
    variables: { projectIdentifier: "evergreen" },
  },
  result: {
    data: {
      project: {
        __typename: "Project",
        id: "evergreen",
        mergeQueueDailyStats: [
          { succeeded: 4, failed: 0, invalidatedByUpstream: 0 },
          { succeeded: 5, failed: 1, invalidatedByUpstream: 0 },
          { succeeded: 6, failed: 1, invalidatedByUpstream: 2 },
        ].map((stats) => ({ __typename: "MergeQueueDayStats", ...stats })),
      },
    },
  },
};
