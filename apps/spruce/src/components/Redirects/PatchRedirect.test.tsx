import {
  MockedProvider,
  renderWithRouterMatch,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  getPatchRoute,
  getVersionRoute,
  redirectRoutes,
} from "constants/routes";
import {
  PatchVersionQuery,
  PatchVersionQueryVariables,
} from "gql/generated/types";
import { PATCH_VERSION } from "gql/queries";
import { PatchRedirect } from "./PatchRedirect";

const patchId = "5e4ff3abe3c3317e352062e4";

const patchVersionMock = (
  version: PatchVersionQuery["patch"]["version"],
): ApolloMock<PatchVersionQuery, PatchVersionQueryVariables> => ({
  request: {
    query: PATCH_VERSION,
    variables: { id: patchId },
  },
  result: {
    data: {
      patch: {
        __typename: "Patch",
        id: patchId,
        version,
      },
    },
  },
});

const renderRedirect = (
  mock: ApolloMock<PatchVersionQuery, PatchVersionQueryVariables>,
) =>
  renderWithRouterMatch(
    <MockedProvider mocks={[mock]}>
      <PatchRedirect />
    </MockedProvider>,
    {
      path: redirectRoutes.patch,
      route: `/patch/${patchId}`,
    },
  );

describe("patchRedirect", () => {
  it("redirects to the version page when the patch has a version", async () => {
    const { router } = renderRedirect(
      patchVersionMock({ __typename: "Version", id: patchId }),
    );
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(getVersionRoute(patchId));
    });
  });

  it("redirects to the configure page when the patch has no version", async () => {
    const { router } = renderRedirect(patchVersionMock(null));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        getPatchRoute(patchId, { configure: true }),
      );
    });
  });
});
