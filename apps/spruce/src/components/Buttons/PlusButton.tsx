import { forwardRef } from "react";
import { Button, ButtonProps } from "@via-ds/components/button";
import Plus from "@via-ds/icons/Plus";

type PlusButtonProps = Omit<ButtonProps, "children"> & {
  children?: React.ReactNode;
};

export const PlusButton = forwardRef<HTMLButtonElement, PlusButtonProps>(
  ({ children, ...rest }, ref) => (
    <Button ref={ref} {...rest}>
      <Plus role="presentation" />
      {children}
    </Button>
  ),
);

PlusButton.displayName = "PlusButton";
