import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Mock } from "vitest";
import { useAuthProviderContext } from "../../context/AuthProvider";
import { render, screen, userEvent } from "../../test_utils";
import LoginPage from ".";

vi.mock("../../context/AuthProvider", () => ({
  useAuthProviderContext: vi.fn(),
}));

describe("LoginPage", () => {
  it.each(["click", "Enter"])(
    "submits credentials once with %s",
    async (method) => {
      const user = userEvent.setup();
      const localLoginMock = vi.fn();
      (useAuthProviderContext as Mock).mockReturnValue({
        isAuthenticated: false,
        localLogin: localLoginMock,
      });

      render(
        <MemoryRouter>
          <LoginPage ignoreAuthCheck />
        </MemoryRouter>,
      );

      await user.type(screen.getByLabelText("Username"), "testuser");
      await user.type(screen.getByLabelText("Password"), "password123");
      if (method === "click") {
        await user.click(screen.getByRole("button", { name: "Login" }));
      } else {
        await user.keyboard("{Enter}");
      }

      expect(localLoginMock).toHaveBeenCalledExactlyOnceWith({
        username: "testuser",
        password: "password123",
      });
    },
  );

  it("redirects to the referrer page when authenticated", () => {
    (useAuthProviderContext as Mock).mockReturnValue({
      isAuthenticated: true,
      localLogin: vi.fn(),
      hasCheckedAuth: true,
    });

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: "/login", state: { referrer: "/waterfall" } },
        ]}
      >
        <Routes>
          <Route element={<LoginPage />} path="/login" />
          <Route
            element={<div data-testid="waterfall">Waterfall</div>}
            path="/waterfall"
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByTestId("waterfall")).toBeInTheDocument();
  });
});
