import { ReactNode, createContext, useContext } from "react";
import { Toaster, toast } from "@via-ds/components/toast";
import { WordBreak } from "../../components/styles";
import { TOAST_TIMEOUT } from "./constants";
import { DispatchToast } from "./types";

interface ToastContextState {
  success: DispatchToast;
  warning: DispatchToast;
  error: DispatchToast;
  info: DispatchToast;
}

export const ToastContext = createContext<ToastContextState | null>(null);

const useToastContext = (): ToastContextState => {
  const context = useContext(ToastContext);
  if (context === null || context === undefined) {
    throw new Error("useToastContext must be used within a ToastProvider");
  }
  return context;
};

const createDispatchToast =
  (variant: keyof ToastContextState, defaultTitle: string): DispatchToast =>
  (
    message,
    closable = true,
    { onClose, shouldTimeout = true, timeout, title } = {},
  ) => {
    const defaultDuration = shouldTimeout ? TOAST_TIMEOUT : Infinity;
    const duration = timeout ?? defaultDuration;

    toast[variant](
      // TODO(UXE-1641): Remove the marker once Via exposes the variant on the toast.
      <span data-testid="toast-title" data-variant={variant}>
        {title || defaultTitle}
      </span>,
      {
        description:
          message != null && message !== "" ? (
            <WordBreak>{message}</WordBreak>
          ) : undefined,
        duration: duration === 0 ? Infinity : duration,
        isDismissible: closable,
        onClose: closable ? onClose : undefined,
      },
    );
  };

const toastContext: ToastContextState = {
  error: createDispatchToast("error", "Error!"),
  info: createDispatchToast("info", "Something Happened!"),
  success: createDispatchToast("success", "Success!"),
  warning: createDispatchToast("warning", "Warning!"),
};

const ToastProvider: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <ToastContext.Provider value={toastContext}>
    {children}
    <Toaster />
  </ToastContext.Provider>
);

export { ToastProvider, useToastContext };
