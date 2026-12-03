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
import { MergeQueueStats } from ".";

describe("MergeQueueStats", () => {
  it("renders the stats for the project", async () => {
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[statsMock]}>
        <MergeQueueStats projectIdentifier={projectIdentifier} />
      </MockedProvider>,
    );
    render(<Component />);
    await waitFor(() => {
      expect(screen.getByTestId("merge-queue-stats")).toBeInTheDocument();
    });
    expect(screen.getByText("12 Succeeded")).toBeInTheDocument();
    expect(screen.getByText("3 Failed")).toBeInTheDocument();
    expect(screen.getByText("2 Invalidated by upstream")).toBeInTheDocument();
  });

  it("opens the 7 day trend in a modal", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <MockedProvider mocks={[statsMock]}>
        <MergeQueueStats projectIdentifier={projectIdentifier} />
      </MockedProvider>,
    );
    render(<Component />);
    await waitFor(() => {
      expect(
        screen.getByTestId("merge-queue-trend-button"),
      ).toBeInTheDocument();
    });
    await user.click(screen.getByTestId("merge-queue-trend-button"));
    expect(screen.getByText("Merge queue, last 7 days")).toBeInTheDocument();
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

const projectIdentifier = "evergreen";

const statsMock: ApolloMock<
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables
> = {
  request: {
    query: MERGE_QUEUE_STATS,
    variables: { projectIdentifier },
  },
  result: {
    data: {
      project: {
        __typename: "Project",
        id: "evergreen",
        mergeQueueDailyStats: {
          __typename: "MergeQueueDailyStats",
          computedAt: new Date("2026-12-03T10:00:00Z"),
          days: [
            ...Array.from({ length: 6 }, () => ({
              succeeded: 4,
              failed: 0,
              invalidatedByUpstream: 0,
            })),
            { succeeded: 12, failed: 3, invalidatedByUpstream: 2 },
          ].map((day) => ({
            __typename: "MergeQueueDayStats" as const,
            ...day,
          })),
        },
      },
    },
  },
};

const errorMock: ApolloMock<
  MergeQueueStatsQuery,
  MergeQueueStatsQueryVariables
> = {
  request: {
    query: MERGE_QUEUE_STATS,
    variables: { projectIdentifier },
  },
  result: {
    errors: [new GraphQLError("Something went wrong")],
  },
};
