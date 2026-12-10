import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  DeleteDistroMutation,
  DeleteDistroMutationVariables,
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables,
} from "gql/generated/types";
import { DELETE_DISTRO } from "gql/mutations";
import { USER_DISTRO_SETTINGS_PERMISSIONS } from "gql/queries";
import { DeleteDistro } from ".";

const DeleteButton = ({ isAdmin = false }: { isAdmin?: boolean }) => (
  <MockedProvider
    mocks={[deleteDistroMock, isAdmin ? isAdminMock : notAdminMock]}
  >
    <DeleteDistro />
  </MockedProvider>
);

describe("deleteDistro", () => {
  it("button is disabled if not admin", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(<DeleteButton />);
    render(<Component />, {
      path: "/distro/:distroId/settings/general",
      route: `/distro/${distroToDelete}/settings/general`,
    });
    const deleteButton = screen.getByRole("button", { name: "Delete distro" });
    expect(deleteButton).toBeDisabled();
    await user.click(document.body);
    await user.hover(deleteButton.parentElement as HTMLElement);
    await waitFor(
      () => {
        expect(screen.getByRole("tooltip")).toHaveTextContent(
          "You must be an admin to perform this action.",
        );
      },
      { timeout: 2000 },
    );
  });

  it("button is enabled if admin", async () => {
    const { Component } = RenderFakeToastContext(<DeleteButton isAdmin />);
    render(<Component />, {
      path: "/distro/:distroId/settings/general",
      route: `/distro/${distroToDelete}/settings/general`,
    });
    const deleteButton = screen.getByRole("button", { name: "Delete distro" });
    await waitFor(() => {
      expect(deleteButton).toBeEnabled();
    });
  });

  it("admin can successfully delete a distro", async () => {
    const user = userEvent.setup();
    const { Component, dispatchToast } = RenderFakeToastContext(
      <DeleteButton isAdmin />,
    );
    render(<Component />, {
      path: "/distro/:distroId/settings/general",
      route: `/distro/${distroToDelete}/settings/general`,
    });
    const deleteButton = screen.getByRole("button", { name: "Delete distro" });
    await waitFor(() => {
      expect(deleteButton).toBeEnabled();
    });

    await user.click(deleteButton);
    const modal = screen.getByRole("alertdialog", {
      name: `Delete “${distroToDelete}”?`,
    });

    const confirmButton = within(modal).getByRole("button", {
      name: "Delete",
    });
    expect(confirmButton).toBeDisabled();

    await user.type(
      within(modal).getByRole("textbox", {
        name: `Type "${distroToDelete}" to confirm`,
      }),
      distroToDelete,
    );
    expect(confirmButton).toBeEnabled();

    await user.click(confirmButton);
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});

const distroToDelete = "localhost";

const deleteDistroMock: ApolloMock<
  DeleteDistroMutation,
  DeleteDistroMutationVariables
> = {
  request: {
    query: DELETE_DISTRO,
    variables: {
      distroId: distroToDelete,
    },
  },
  result: {
    data: {
      deleteDistro: {
        __typename: "DeleteDistroPayload",
        deletedDistroId: "localhost",
      },
    },
  },
};

const isAdminMock: ApolloMock<
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables
> = {
  request: {
    query: USER_DISTRO_SETTINGS_PERMISSIONS,
    variables: {
      distroId: distroToDelete,
    },
  },
  result: {
    data: {
      user: {
        __typename: "User",
        userId: "me",
        permissions: {
          __typename: "Permissions",
          canCreateDistro: true,
          distroPermissions: {
            __typename: "DistroPermissions",
            id: distroToDelete,
            admin: true,
            edit: true,
          },
        },
      },
    },
  },
};

const notAdminMock: ApolloMock<
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables
> = {
  request: {
    query: USER_DISTRO_SETTINGS_PERMISSIONS,
    variables: {
      distroId: distroToDelete,
    },
  },
  result: {
    data: {
      user: {
        __typename: "User",
        userId: "me",
        permissions: {
          __typename: "Permissions",
          canCreateDistro: false,
          distroPermissions: {
            __typename: "DistroPermissions",
            id: distroToDelete,
            admin: false,
            edit: false,
          },
        },
      },
    },
  },
};
