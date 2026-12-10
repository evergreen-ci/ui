import {
  MockedProvider,
  act,
  renderHook,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { HIDDEN_TAB_POLL_INTERVAL } from "constants/index";
import { VERSION_STATUS } from "gql/queries";
import { PatchStatus } from "types/patch";
import { useVersionFavicon } from ".";

const VERSION_ID = "version_1";

const statusMock = (status: string) => ({
  request: { query: VERSION_STATUS, variables: { versionId: VERSION_ID } },
  result: vi.fn(() => ({
    data: { version: { __typename: "Version", id: VERSION_ID, status } },
  })),
});

const getFavicon = () => document.getElementById("favicon") as HTMLLinkElement;

const setPageVisibility = (state: "visible" | "hidden") => {
  act(() => {
    Object.defineProperty(document, "visibilityState", {
      value: state,
      configurable: true,
    });
    document.dispatchEvent(new window.Event("visibilitychange"));
  });
};

const renderFavicon = (mocks: ReturnType<typeof statusMock>[]) =>
  renderHook(() => useVersionFavicon(VERSION_ID), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={mocks}>{children}</MockedProvider>
    ),
  });

describe("useVersionFavicon", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const link = document.createElement("link");
    link.id = "favicon";
    link.href = "/favicon.svg";
    document.head.appendChild(link);
    setPageVisibility("visible");
  });

  afterEach(() => {
    getFavicon().remove();
    vi.useRealTimers();
  });

  it.each([
    [PatchStatus.Success, "/favicon-success.svg"],
    [PatchStatus.Failed, "/favicon-failed.svg"],
    [PatchStatus.Aborted, "/favicon-failed.svg"],
    [PatchStatus.Started, "/favicon-pending.svg"],
    [PatchStatus.Created, "/favicon-pending.svg"],
  ])("sets the favicon for a %s version", async (status, expectedHref) => {
    renderFavicon([statusMock(status)]);
    await waitFor(() => {
      expect(getFavicon().getAttribute("href")).toBe(expectedHref);
    });
  });

  it("resets the favicon to the default when unmounted", async () => {
    const { unmount } = renderFavicon([statusMock(PatchStatus.Success)]);
    await waitFor(() => {
      expect(getFavicon().getAttribute("href")).toBe("/favicon-success.svg");
    });
    unmount();
    expect(getFavicon().getAttribute("href")).toBe("/favicon.svg");
  });

  it("polls the status while the tab is hidden and the version is running", async () => {
    const running = statusMock(PatchStatus.Started);
    const finished = statusMock(PatchStatus.Success);
    renderFavicon([running, finished]);
    await waitFor(() => {
      expect(getFavicon().getAttribute("href")).toBe("/favicon-pending.svg");
    });

    setPageVisibility("hidden");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(HIDDEN_TAB_POLL_INTERVAL);
    });

    await waitFor(() => {
      expect(getFavicon().getAttribute("href")).toBe("/favicon-success.svg");
    });
    expect(finished.result).toHaveBeenCalledTimes(1);
  });

  it("does not poll while the tab is visible", async () => {
    const running = statusMock(PatchStatus.Started);
    const next = statusMock(PatchStatus.Success);
    renderFavicon([running, next]);
    await waitFor(() => {
      expect(running.result).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(HIDDEN_TAB_POLL_INTERVAL * 2);
    });

    expect(next.result).not.toHaveBeenCalled();
    expect(getFavicon().getAttribute("href")).toBe("/favicon-pending.svg");
  });

  it("stops polling when the tab becomes visible again", async () => {
    const running = statusMock(PatchStatus.Started);
    const next = statusMock(PatchStatus.Success);
    renderFavicon([running, next]);
    await waitFor(() => {
      expect(running.result).toHaveBeenCalledTimes(1);
    });

    setPageVisibility("hidden");
    setPageVisibility("visible");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(HIDDEN_TAB_POLL_INTERVAL * 2);
    });

    expect(next.result).not.toHaveBeenCalled();
  });
});
