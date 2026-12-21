import { MockedProvider, renderHook, waitFor } from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import { ImagesQuery, ImagesQueryVariables } from "gql/generated/types";
import { IMAGES } from "gql/queries";
import { useImageExists } from ".";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MockedProvider mocks={[getImages]}>{children}</MockedProvider>
);

describe("useImageExists", () => {
  it("returns true when the image is in the list of images", async () => {
    const { result } = renderHook(() => useImageExists("debian12"), {
      wrapper,
    });
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.imageExists).toBe(true);
  });

  it("returns false when the image is not in the list of images", async () => {
    const { result } = renderHook(() => useImageExists("not-built-yet"), {
      wrapper,
    });
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.imageExists).toBe(false);
  });

  it("returns false without querying when no image is provided", () => {
    const { result } = renderHook(() => useImageExists(""), {
      wrapper,
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.imageExists).toBe(false);
  });
});

const getImages: ApolloMock<ImagesQuery, ImagesQueryVariables> = {
  request: {
    query: IMAGES,
    variables: {},
  },
  result: {
    data: {
      images: ["amazon2", "debian12", "suse15", "ubuntu1604"],
    },
  },
};
