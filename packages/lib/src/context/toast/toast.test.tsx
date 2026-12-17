import { ViaProvider } from "@via-ds/components/provider";
import { toast } from "@via-ds/components/toast";
import {
  act,
  render,
  renderComponentWithHook,
  renderHook,
  screen,
  userEvent,
  waitFor,
} from "test_utils";
import { RenderFakeToastContext } from "./__mocks__";
import { TOAST_TIMEOUT } from "./constants";
import { ToastProvider, useToastContext } from ".";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ViaProvider>
    <ToastProvider>{children}</ToastProvider>
  </ViaProvider>
);

const toastTitleId = "toast-title";

describe("toast", () => {
  const closeIconLabel = "Close";

  afterEach(() => {
    act(() => toast.dismiss());
    vi.useRealTimers();
  });

  it("should error when rendered outside of ToastProvider context", () => {
    // This test intentionally throws an error, so we need to mock the error object to prevent it
    // from flooding the test runner.
    const errorObject = console.error;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { Component } = renderComponentWithHook(useToastContext, <div />);
    expect(() => render(<Component />)).toThrow(
      "useToastContext must be used within a ToastProvider",
    );
    console.error = errorObject;
  });

  it("should not display a toast by default", () => {
    const { Component } = renderComponentWithHook(useToastContext, <div />);
    render(<Component />, { wrapper });
    expect(screen.queryByTestId(toastTitleId)).not.toBeInTheDocument();
  });

  it("should be able to set a custom title for a toast", async () => {
    const { Component, hook } = renderComponentWithHook(
      useToastContext,
      <div />,
    );
    render(<Component />, {
      wrapper,
    });
    act(() => {
      hook.current.info("test string", true, { title: "Custom Title" });
    });
    expect(await screen.findByText("Custom Title")).toBeInTheDocument();
    expect(screen.queryByText("Something Happened!")).not.toBeInTheDocument();
    expect(screen.getByText("test string")).toBeInTheDocument();
  });

  it.each(["", null, undefined])(
    "renders a title-only toast for message %j",
    async (message) => {
      const { result } = renderHook(useToastContext, { wrapper });

      act(() => {
        result.current.success(message);
      });

      expect(await screen.findByRole("listitem")).toHaveTextContent(
        /^Success!$/,
      );
    },
  );

  it.each([
    ["success", "Success!"],
    ["error", "Error!"],
    ["warning", "Warning!"],
    ["info", "Something Happened!"],
  ] as const)("displays a %s toast", async (variant, title) => {
    const { result } = renderHook(useToastContext, { wrapper });

    act(() => {
      result.current[variant]("test string");
    });

    expect(await screen.findByText(title)).toHaveAttribute(
      "data-variant",
      variant,
    );
    expect(screen.getByText("test string")).toBeInTheDocument();
  });

  describe("closing the toast", () => {
    it("should be able to close a toast by clicking the X button by default", async () => {
      const user = userEvent.setup();
      const { Component, hook } = renderComponentWithHook(
        useToastContext,
        <div />,
      );
      render(<Component />, {
        wrapper,
      });
      act(() => {
        hook.current.info("test string");
      });

      await user.click(
        await screen.findByRole("button", { name: closeIconLabel }),
      );
      await waitFor(() => {
        expect(screen.queryByTestId(toastTitleId)).not.toBeInTheDocument();
      });
    });

    it("should not be able to close the toast when closable is false", async () => {
      const { Component, hook } = renderComponentWithHook(
        useToastContext,
        <div />,
      );
      render(<Component />, {
        wrapper,
      });
      act(() => {
        hook.current.info("test string", false);
      });
      expect(await screen.findByTestId(toastTitleId)).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: closeIconLabel }),
      ).not.toBeInTheDocument();
    });

    it("should trigger a callback function onClose", async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const { Component, hook } = renderComponentWithHook(
        useToastContext,
        <div />,
      );
      render(<Component />, {
        wrapper,
      });
      act(() => {
        hook.current.info("test string", true, { onClose });
      });

      await user.click(
        await screen.findByRole("button", { name: closeIconLabel }),
      );
      await waitFor(() => {
        expect(screen.queryByTestId(toastTitleId)).not.toBeInTheDocument();
      });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it.each([
      {
        name: "the default duration",
        options: {},
        duration: TOAST_TIMEOUT,
        closable: true,
      },
      {
        name: "an explicit timeout",
        options: { shouldTimeout: false, timeout: 500 },
        duration: 500,
        closable: true,
      },
      {
        name: "a timeout without a close button",
        options: { timeout: 500 },
        duration: 500,
        closable: false,
      },
    ])(
      "dismisses a toast after $name",
      async ({ closable, duration, options }) => {
        vi.useFakeTimers();
        const onClose = vi.fn();
        const { result } = renderHook(useToastContext, { wrapper });
        act(() => {
          result.current.info("test string", closable, { ...options, onClose });
          vi.advanceTimersByTime(0);
        });

        act(() => vi.advanceTimersByTime(duration - 1));
        expect(screen.getByText("test string")).toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();

        act(() => vi.advanceTimersByTime(1));
        await waitFor(() => {
          expect(screen.queryByText("test string")).not.toBeInTheDocument();
        });
        expect(onClose).toHaveBeenCalledTimes(closable ? 1 : 0);
      },
    );

    it.each([
      { name: "the timeout is disabled", options: { shouldTimeout: false } },
      { name: "the timeout is zero", options: { timeout: 0 } },
    ])("keeps a toast visible when $name", ({ options }) => {
      vi.useFakeTimers();
      const { result } = renderHook(useToastContext, { wrapper });
      act(() => {
        result.current.warning("test string", true, options);
        vi.advanceTimersByTime(0);
      });

      act(() => vi.advanceTimersByTime(TOAST_TIMEOUT));
      expect(screen.getByText("test string")).toBeInTheDocument();
    });
  });
});

describe("mocked toast", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should be able to mock the toast in a component test", async () => {
    const user = userEvent.setup();
    const ToastComponent: React.FC = () => {
      const dispatchToast = useToastContext();
      return (
        <button onClick={() => dispatchToast.success("test")} type="button">
          Click Me
        </button>
      );
    };

    const {
      Component,
      dispatchToast,
      useToastContext: useToastContextSpied,
    } = RenderFakeToastContext(<ToastComponent />);

    render(<Component />);
    await user.click(screen.getByText("Click Me"));
    expect(useToastContextSpied).toHaveBeenCalledTimes(1);
    expect(dispatchToast.success).toHaveBeenCalledWith("test");
  });

  it("should be able to mock the toast in a hook test", () => {
    const useUpdateToastTest = () => {
      const dispatchToast = useToastContext();
      dispatchToast.success("test");
    };

    const { dispatchToast, useToastContext: useToastContextSpied } =
      RenderFakeToastContext();
    renderHook(() => useUpdateToastTest());
    expect(useToastContextSpied).toHaveBeenCalledTimes(1);
    expect(dispatchToast.success).toHaveBeenCalledWith("test");
  });
});
