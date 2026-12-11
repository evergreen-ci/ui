import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  MockedResponse,
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables,
} from "gql/generated/types";
import { USER_DISTRO_SETTINGS_PERMISSIONS } from "gql/queries";
import { NewDistroButton } from "./NewDistroButton";

const Button = ({ mock = hasPermissionsMock }: { mock?: MockedResponse }) => (
  <MockedProvider mocks={[mock]}>
    <NewDistroButton />
  </MockedProvider>
);

describe("new distro button", () => {
  it("does not show button when user lacks permissions", async () => {
    const lacksPermissionsMock: ApolloMock<
      UserDistroSettingsPermissionsQuery,
      UserDistroSettingsPermissionsQueryVariables
    > = {
      request: {
        query: USER_DISTRO_SETTINGS_PERMISSIONS,
        variables: { distroId },
      },
      result: {
        data: {
          user: {
            __typename: "User",
            userId: "string",
            permissions: {
              __typename: "Permissions",
              canCreateDistro: false,
              distroPermissions: {
                __typename: "DistroPermissions",
                id: distroId,
                admin: false,
                edit: false,
              },
            },
          },
        },
      },
    };
    const { Component } = RenderFakeToastContext(
      <Button mock={lacksPermissionsMock} />,
    );
    render(<Component />, {
      path: "/distro/:distroId/settings/general",
      route: `/distro/${distroId}/settings/general`,
    });

    expect(
      screen.queryByRole("button", { name: "New distro" }),
    ).not.toBeInTheDocument();
  });

  describe("when user has create distro permissions", () => {
    it("clicking the button opens the menu", async () => {
      const user = userEvent.setup();
      const { Component } = RenderFakeToastContext(<Button />);
      render(<Component />, {
        path: "/distro/:distroId/settings/general",
        route: `/distro/${distroId}/settings/general`,
      });

      await screen.findByText("New distro");
      await user.click(screen.getByRole("button", { name: "New distro" }));
      await waitFor(() => {
        expect(screen.getByRole("menu")).toBeVisible();
      });
    });

    it("clicking the 'Create new distro' button opens the create distro modal and closes the menu", async () => {
      const user = userEvent.setup();
      const { Component } = RenderFakeToastContext(<Button />);
      render(<Component />, {
        path: "/distro/:distroId/settings/general",
        route: `/distro/${distroId}/settings/general`,
      });

      await screen.findByText("New distro");
      await user.click(screen.getByRole("button", { name: "New distro" }));
      await waitFor(() => {
        expect(screen.getByRole("menu")).toBeVisible();
      });
      await user.click(
        screen.getByRole("menuitem", { name: "Create new distro" }),
      );
      await waitFor(() => {
        expect(screen.queryByTestId("create-distro-modal")).toBeVisible();
      });
      await waitFor(() => {
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      });
    });

    it("clicking the 'Copy distro' button opens the create distro modal and closes the menu", async () => {
      const user = userEvent.setup();
      const { Component } = RenderFakeToastContext(<Button />);
      render(<Component />, {
        path: "/distro/:distroId/settings/general",
        route: `/distro/${distroId}/settings/general`,
      });

      await screen.findByText("New distro");
      await user.click(screen.getByRole("button", { name: "New distro" }));
      await waitFor(() => {
        expect(screen.getByRole("menu")).toBeVisible();
      });
      await user.click(screen.getByRole("menuitem", { name: "Copy distro" }));
      await waitFor(() => {
        expect(screen.queryByTestId("copy-distro-modal")).toBeVisible();
      });
      await waitFor(() => {
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      });
    });
  });
});

const distroId = "localhost";

const hasPermissionsMock: ApolloMock<
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables
> = {
  request: {
    query: USER_DISTRO_SETTINGS_PERMISSIONS,
    variables: { distroId },
  },
  result: {
    data: {
      user: {
        __typename: "User",
        userId: "string",
        permissions: {
          __typename: "Permissions",
          canCreateDistro: true,
          distroPermissions: {
            __typename: "DistroPermissions",
            id: distroId,
            admin: true,
            edit: true,
          },
        },
      },
    },
  },
};
