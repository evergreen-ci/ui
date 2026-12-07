export type DispatchToast = (
  message: React.ReactNode,
  closable?: boolean,
  options?: {
    onClose?: () => void;
    shouldTimeout?: boolean;
    title?: string;
    timeout?: number;
  },
) => void;
