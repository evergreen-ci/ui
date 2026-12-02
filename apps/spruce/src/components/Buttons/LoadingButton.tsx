// TODO(UXE-1551): only ButtonDropdown uses this. Delete it once ButtonDropdown moves to Via.
import { forwardRef } from "react";
import { ButtonProps, Button as LeafyGreenButton } from "@leafygreen-ui/button";
import { Spinner } from "@leafygreen-ui/loading-indicator/spinner";

export type LoadingButtonProps = Omit<ButtonProps, "isLoading"> & {
  loading?: boolean;
};

export const LoadingButton = forwardRef<HTMLElement, LoadingButtonProps>(
  ({ loading = false, ...rest }, ref) => (
    <LeafyGreenButton
      ref={ref}
      isLoading={loading}
      loadingIndicator={<Spinner />}
      {...rest}
    />
  ),
);

LoadingButton.displayName = "LoadingButton";
