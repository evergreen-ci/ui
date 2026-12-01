import { InMemoryCache } from "@apollo/client";
import { MockedProvider, renderHook } from "@evg-ui/lib/test_utils";
import { PARSLEY_CONFIG } from "gql/queries";
import { useLogOrigin } from ".";

describe("useLogOrigin", () => {
  it("reads the configured log origin from the Apollo cache", () => {
    const cache = new InMemoryCache();
    cache.writeQuery({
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
      loading: false,
      logOrigin: "https://log-backend.example.com",
    });
  });
});
