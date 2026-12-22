import { GraphQLError } from "graphql";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables,
} from "gql/generated/types";
import { MERGE_QUEUE_STATS } from "gql/queries";
import { lastDayMock, projectIdentifier, trendMock } from "./testData";
import { MergeQueueStats } from ".";

vi.mock("react-google-charts", () => ({
  Chart: ({ data }: { data: unknown[][] }) => (
    <pre data-testid="trend-chart">{JSON.stringify(data)}</pre>
  ),
}));

vi.mock("hooks/useDimensions", () => ({
  useDimensions: () => ({ width: 800, height: 320 }),
}));

describe("MergeQueueStats", () => {
  it("renders the last 24 hours of stats without fetching the trend", async () => {
    const { Component, dispatchToast } = RenderFakeToastContext(
      <MockedProvider mocks={[lastDayMock]}>
        <MergeQueueStats projectIdentifier={projectIdentifier} />
      </MockedProvider>,
    );
    render(<Component />);
    expect(screen.getByTestId("merge-queue-stats")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("12 Succeeded")).toBeInTheDocument();
    });
    expect(screen.getByText("3 Failed")).toBeInTheDocument();
    expect(screen.getByText("2 Aborted")).toBeInTheDocument();
    expect(dispatchToast.error).not.toHaveBeenCalled();
  });

  it("fetches the 7 day trend when the modal is opened", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[lastDayMock, trendMock]}>
        <MergeQueueStats projectIdentifier={projectIdentifier} />
      </MockedProvider>,
    );
    render(<Component />);
    await waitFor(() => {
      expect(screen.getByText("12 Succeeded")).toBeInTheDocument();
    });
    await user.click(screen.getByTestId("merge-queue-trend-button"));
    expect(screen.getByText("Merge queue, last 7 days")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("trend-chart")).toBeInTheDocument();
    });
    const rows = JSON.parse(screen.getByTestId("trend-chart").textContent!);
    expect(rows).toHaveLength(8);
  });

  it("dispatches an error toast and renders nothing when the query fails", async () => {
    const { Component, dispatchToast } = RenderFakeToastContext(
      <MockedProvider mocks={[errorMock]}>
        <MergeQueueStats projectIdentifier={projectIdentifier} />
      </MockedProvider>,
    );
    render(<Component />);
    await waitFor(() => {
      expect(dispatchToast.error).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByTestId("merge-queue-stats")).not.toBeInTheDocument();
  });
});

const errorMock: ApolloMock<
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables
> = {
  request: {
    query: MERGE_QUEUE_STATS,
    variables: { projectIdentifier, days: 1 },
  },
  result: {
    errors: [new GraphQLError("Something went wrong")],
  },
};
