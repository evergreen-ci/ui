import { InMemoryCache } from "@apollo/client";
import { MockedProvider, renderHook, waitFor } from "@evg-ui/lib/test_utils";
import { ParsleyConfigQuery } from "gql/generated/types";
import { PARSLEY_CONFIG } from "gql/queries";
import { useLogOrigin } from ".";

describe("useLogOrigin", () => {
  it("reads the configured log origin from the Apollo cache", () => {
    const cache = new InMemoryCache();
    cache.writeQuery<ParsleyConfigQuery>({
      query: PARSLEY_CONFIG,
      data: {
        spruceConfig: {
          __typename: "SpruceConfig",
          ui: {
            __typename: "UIConfig",
            logUrl: "https://log-backend.example.com",
          },
        },
      },
    });
    const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
      <MockedProvider cache={cache} mocks={[]}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useLogOrigin(), { wrapper });

    expect(result.current).toEqual({
      error: undefined,
      loading: false,
      logOrigin: "https://log-backend.example.com",
    });
  });

  it("reports a failed config query without staying in a loading state", async () => {
    const error = new Error("Config unavailable");
    const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
      <MockedProvider mocks={[{ request: { query: PARSLEY_CONFIG }, error }]}>
        {children}
      </MockedProvider>
    );
    const { result } = renderHook(() => useLogOrigin(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(error);
    expect(result.current.logOrigin).toBeUndefined();
  });
});
