import {
  MockedProvider,
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import { DistrosQuery, DistrosQueryVariables } from "gql/generated/types";
import { DISTROS } from "gql/queries";
import { DistroSelect } from ".";

const wrapper = ({ children }: React.PropsWithChildren) => (
  <MockedProvider mocks={[distrosMock]}>{children}</MockedProvider>
);

describe("distro select", () => {
  it("shows distro name as dropdown content", async () => {
    render(<DistroSelect selectedDistro="localhost" />, {
      wrapper,
    });
    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: "Distro" })).toBeEnabled();
    });
    await waitFor(() => {
      expect(screen.getByDisplayValue("localhost")).toBeVisible();
    });
  });

  it("selecting a different distro will navigate to the correct URL", async () => {
    const user = userEvent.setup();
    const { router } = render(<DistroSelect selectedDistro="localhost" />, {
      wrapper,
      route: "/distro/localhost/settings/general",
      path: "/distro/:distroId/settings/:tab",
    });
    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: "Distro" })).toBeEnabled();
    });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Distro" }));
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeVisible();
    });
    await user.click(screen.getByRole("option", { name: "abc" }));
    expect(router.state.location.pathname).toBe("/distro/abc/settings/general");
  });

  it("typing in the text input will narrow down search results", async () => {
    const user = userEvent.setup();
    render(<DistroSelect selectedDistro="localhost" />, {
      wrapper,
    });
    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: "Distro" })).toBeEnabled();
    });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Distro" }));
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeVisible();
    });

    expect(screen.getAllByRole("option")).toHaveLength(3);
    await user.clear(screen.getByPlaceholderText("Select distro"));
    await user.type(screen.getByPlaceholderText("Select distro"), "abc");
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("groups admin-only distros under a heading", async () => {
    const user = userEvent.setup();
    render(<DistroSelect selectedDistro="localhost" />, {
      wrapper,
    });
    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: "Distro" })).toBeEnabled();
    });

    await user.click(screen.getByRole("combobox", { name: "Distro" }));
    const adminGroup = await screen.findByRole("group", { name: "Admin-Only" });
    expect(
      within(adminGroup)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toStrictEqual(["localhost2", "abc"]);
  });

  it("searching for an alias returns related distros", async () => {
    const user = userEvent.setup();
    render(<DistroSelect selectedDistro="localhost" />, {
      wrapper,
    });
    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: "Distro" })).toBeEnabled();
    });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Distro" }));
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeVisible();
    });

    expect(screen.getAllByRole("option")).toHaveLength(3);
    await user.clear(screen.getByPlaceholderText("Select distro"));
    await user.type(
      screen.getByPlaceholderText("Select distro"),
      "alphabetical",
    );
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });
});

const distrosMock: ApolloMock<DistrosQuery, DistrosQueryVariables> = {
  request: {
    query: DISTROS,
    variables: { onlySpawnable: false },
  },
  result: {
    data: {
      distros: [
        {
          adminOnly: false,
          aliases: [],
          availableRegions: [],
          id: "localhost",
          isVirtualWorkStation: true,
          name: "localhost",
        },
        {
          adminOnly: true,
          aliases: [],
          availableRegions: [],
          id: "localhost2",
          isVirtualWorkStation: false,
          name: "localhost2",
        },
        {
          aliases: ["alphabetical"],
          adminOnly: true,
          availableRegions: [],
          id: "abc",
          isVirtualWorkStation: true,
          name: "abc",
        },
      ],
    },
  },
};
