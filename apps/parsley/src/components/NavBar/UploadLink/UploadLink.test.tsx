import { ViaProvider } from "@via-ds/components/provider";
import { useNavigate } from "react-router-dom";
import {
  renderWithRouterMatch as render,
  screen,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import UploadLink from ".";

const ViaRouter: React.FC<React.PropsWithChildren> = ({ children }) => {
  const navigate = useNavigate();
  return <ViaProvider navigate={navigate}>{children}</ViaProvider>;
};

describe("uploadLink", () => {
  it("navigates to /upload without prompting when there are no logs", async () => {
    const user = userEvent.setup();
    const clearLogs = vi.fn();
    const { router } = render(
      <UploadLink clearLogs={clearLogs} hasLogs={false} />,
      { path: "/*", wrapper: ViaRouter },
    );
    const link = screen.getByRole("link", { name: "Upload" });
    expect(link).toHaveAttribute("href", "/upload");
    await user.click(link);
    expect(router.state.location.pathname).toBe("/upload");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens a confirmation modal without navigating when there are logs", async () => {
    const user = userEvent.setup();
    const clearLogs = vi.fn();
    const { router } = render(<UploadLink clearLogs={clearLogs} hasLogs />, {
      path: "/*",
      route: "/logs",
    });
    await user.tab();
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.queryByTestId("confirmation-modal")).toBeVisible();
    });
    expect(router.state.location.pathname).toBe("/logs");
  });

  it("closing the modal does not clear logs", async () => {
    const user = userEvent.setup();
    const clearLogs = vi.fn();
    render(<UploadLink clearLogs={clearLogs} hasLogs />);
    await user.click(screen.getByText("Upload"));
    await waitFor(() => {
      expect(screen.queryByTestId("confirmation-modal")).toBeVisible();
    });

    const cancelButton = screen.getByRole("button", {
      name: "Cancel",
    });
    await user.click(cancelButton);
    await waitFor(() => {
      expect(screen.queryByTestId("confirmation-modal")).not.toBeVisible();
    });
    expect(clearLogs).not.toHaveBeenCalled();
  });

  it("confirming the modal clears logs and navigates to /upload", async () => {
    const user = userEvent.setup();
    const clearLogs = vi.fn();
    const { router } = render(<UploadLink clearLogs={clearLogs} hasLogs />, {
      path: "/*",
      route: "/logs",
    });
    await user.click(screen.getByText("Upload"));
    await waitFor(() => {
      expect(screen.queryByTestId("confirmation-modal")).toBeVisible();
    });
    const confirmButton = screen.getByRole("button", {
      name: "Confirm",
    });
    await user.click(confirmButton);
    await waitFor(() => {
      expect(screen.queryByTestId("confirmation-modal")).not.toBeVisible();
    });
    expect(router.state.location.pathname).toBe("/upload");
    expect(clearLogs).toHaveBeenCalledTimes(1);
  });
});
