import { useEffect } from "react";
import { Button } from "@via-ds/components/button";
import { Menu, MenuItem, MenuPopover, MenuRoot } from "@via-ds/components/menu";
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import CaretDown from "@via-ds/icons/CaretDown";
import Ellipsis from "@via-ds/icons/Ellipsis";
import styles from "./ButtonDropdown.module.css";

type Props = {
  children?: React.ReactNode;
  disabled?: boolean;
  "data-testid"?: string;
  dropdownItems?: React.ReactNode[];
  label?: React.ReactNode;
  loading?: boolean;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  size?: React.ComponentProps<typeof Button>["size"];
  triggerRef?: React.Ref<HTMLButtonElement>;
};

export const ButtonDropdown: React.FC<Props> = ({
  children,
  "data-testid": dataTestId = "ellipsis-btn",
  disabled = false,
  dropdownItems,
  label,
  loading = false,
  open,
  setOpen,
  size,
  triggerRef,
}) => (
  <MenuRoot isOpen={open} onOpenChange={setOpen}>
    <Button
      ref={triggerRef}
      aria-label={label ? undefined : "More actions"}
      className={size === undefined ? styles.trigger : undefined}
      data-testid={dataTestId}
      isDisabled={disabled}
      isPending={loading}
      size={size}
    >
      {label ? [label, <CaretDown key="caret" />] : <Ellipsis />}
    </Button>
    <MenuPopover>
      <Menu className={styles.menu} data-testid="card-dropdown">
        {dropdownItems ?? children}
      </Menu>
    </MenuPopover>
  </MenuRoot>
);

export const DropdownItem = MenuItem;

// Via's Menu CSS recolors the direct children of an item, which would leave the
// tooltip text unreadable, so the tooltip carries its own color override.
export const DisabledItemTooltip: React.FC<{
  children: React.ReactNode;
  isDisabled: boolean;
  message: React.ReactNode;
}> = ({ children, isDisabled, message }) => (
  <TooltipRoot isDisabled={!isDisabled} side="left">
    <TooltipTrigger>
      <span>{children}</span>
    </TooltipTrigger>
    <Tooltip className={styles.disabledItemTooltip}>{message}</Tooltip>
  </TooltipRoot>
);

export const usePopconfirmMenuItemProps = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", closeOnEscape, true);
    return () => document.removeEventListener("keydown", closeOnEscape, true);
  }, [isOpen, onClose]);

  return (id: string, onAction: () => void, isPopconfirmOpen: boolean) => ({
    className: isPopconfirmOpen ? styles.openItem : undefined,
    id,
    onAction,
    shouldCloseOnSelect: false,
  });
};
