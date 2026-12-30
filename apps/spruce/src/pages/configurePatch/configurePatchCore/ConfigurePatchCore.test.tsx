import { MockLink } from "@apollo/client/testing";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  act,
  renderWithRouterMatch,
  screen,
  userEvent,
} from "@evg-ui/lib/test_utils";
import {
  SchedulePatchMutation,
  SchedulePatchMutationVariables,
} from "gql/generated/types";
import { SCHEDULE_PATCH } from "gql/mutations";
import { patchQuery } from "./testData";
import ConfigurePatchCore from ".";

const { sendEvent } = vi.hoisted(() => ({ sendEvent: vi.fn() }));

vi.mock("analytics", () => ({
  usePatchAnalytics: () => ({ sendEvent }),
}));

describe("ConfigurePatchCore scheduling", () => {
  afterEach(() => vi.useRealTimers());

  it("tracks each submission once and lets the user retry a failed request", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const responseDelay = 1;
    const { dispatchToast } = RenderFakeToastContext();
    const patch = {
      ...patchQuery.patch,
      parameters: [{ key: "revision", value: "latest" }],
    };
    const mock: MockLink.MockedResponse<
      SchedulePatchMutation,
      SchedulePatchMutationVariables
    > = {
      request: {
        query: SCHEDULE_PATCH,
        variables: {
          patchId: patch.id,
          configure: {
            description: "updated patch",
            parameters: patch.parameters,
            variantsTasks: [
              { variant: "ubuntu2004", tasks: ["test"], displayTasks: [] },
            ],
            patchTriggerAliases: ["evergreen"],
          },
        },
      },
      delay: responseDelay,
      error: new Error("Try again"),
      maxUsageCount: 2,
    };

    renderWithRouterMatch(
      <MockedProvider mocks={[mock]}>
        <ConfigurePatchCore
          generatedTaskCounts={[]}
          loadingGeneratedTaskCounts={false}
          patch={patch}
        />
      </MockedProvider>,
      {
        path: "/patch/:patchId/configure/:tab",
        route: `/patch/${patch.id}/configure/tasks`,
      },
    );

    const patchName = screen.getByRole("textbox", { name: "Patch Name" });
    await user.clear(patchName);
    await user.type(patchName, "updated patch");
    await user.click(screen.getByRole("checkbox", { name: /^test$/ }));
    await user.click(screen.getByText("evergreen (evergreen)"));
    await user.click(
      screen.getByRole("checkbox", { name: "Add alias to patch" }),
    );

    const schedule = screen.getByTestId("schedule-patch");
    await user.click(schedule);
    expect(schedule).toHaveAttribute("data-pending", "true");
    expect(schedule).toHaveFocus();
    await user.keyboard("{Enter}{Space}");
    expect(sendEvent).toHaveBeenCalledExactlyOnceWith({
      name: "Clicked schedule patch button",
      "task.scheduled_count": 1,
      "aliases.scheduled_count": 1,
    });

    await act(() => vi.advanceTimersByTimeAsync(responseDelay));
    expect(schedule).not.toHaveAttribute("data-pending");
    expect(dispatchToast.error).toHaveBeenCalledWith(
      expect.stringContaining("Try again"),
    );

    await user.click(schedule);
    expect(sendEvent).toHaveBeenCalledTimes(2);
    await act(() => vi.advanceTimersByTimeAsync(responseDelay));
    expect(dispatchToast.error).toHaveBeenCalledTimes(2);
  });
});
