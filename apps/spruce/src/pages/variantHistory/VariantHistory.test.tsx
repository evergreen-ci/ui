import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { getVariantHistoryRoute, routes } from "constants/routes";
import { MainlineCommitsForHistoryQueryVariables } from "gql/generated/types";
import {
  MAINLINE_COMMITS_FOR_HISTORY,
  PROJECT_BANNER,
  TASK_NAMES_FOR_BUILD_VARIANT,
} from "gql/queries";
import VariantHistory from ".";

describe("Variant History", () => {
  it("matches the selected task name literally in the mainline commits query", async () => {
    const taskName = "unittest--[a-z]";
    const historyResult = vi.fn(
      (_variables: MainlineCommitsForHistoryQueryVariables) => ({
        data: { mainlineCommits: { versions: [] } },
      }),
    );
    const { Component } = RenderFakeToastContext(
      <MockedProvider
        mocks={[
          {
            request: {
              query: MAINLINE_COMMITS_FOR_HISTORY,
              variables: () => true,
            },
            result: historyResult,
          },
          {
            request: {
              query: PROJECT_BANNER,
              variables: { identifier: "evergreen" },
            },
            result: { data: { project: { id: "evergreen", banner: null } } },
          },
          {
            request: {
              query: TASK_NAMES_FOR_BUILD_VARIANT,
              variables: {
                projectIdentifier: "evergreen",
                buildVariant: "lint",
              },
            },
            result: { data: { taskNamesForBuildVariant: [taskName] } },
          },
        ]}
      >
        <VariantHistory />
      </MockedProvider>,
    );
    renderWithRouterMatch(<Component />, {
      route: getVariantHistoryRoute("evergreen", "lint", {
        visibleColumns: [taskName],
      }),
      path: routes.variantHistory,
    });

    await waitFor(() => expect(historyResult).toHaveBeenCalledOnce());
    const { tasks } = historyResult.mock.calls[0][0].buildVariantOptions;
    expect(tasks).toHaveLength(1);
    const taskFilter = new RegExp(tasks?.[0] ?? "");
    expect(taskName).toMatch(taskFilter);
    expect("unittest--a").not.toMatch(taskFilter);
  });
});
