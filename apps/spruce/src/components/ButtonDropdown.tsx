import { useEffect, useState } from "react";
import {
  Button,
  Menu,
  MenuItem,
  MenuPopover,
  MenuRoot,
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components";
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
  triggerRef,
}) => (
  <MenuRoot isOpen={open} onOpenChange={setOpen}>
    <Button
      ref={triggerRef}
      aria-label={label ? undefined : "More actions"}
      className={styles.trigger}
      data-testid={dataTestId}
      isDisabled={disabled}
      isPending={loading}
    >
      {label ? (
        <>
          {label}
          <CaretDown />
        </>
      ) : (
        <Ellipsis />
      )}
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

export const usePopconfirmAnchor = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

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

  const getItemProps = (
    id: string,
    onAction: () => void,
    isPopconfirmOpen: boolean,
  ) => ({
    className: isPopconfirmOpen ? styles.openItem : undefined,
    id,
    onAction: () => {
      setAnchorEl(
        document.querySelector<HTMLElement>(
          `[role="menuitem"][data-key="${id}"]`,
        ),
      );
      onAction();
    },
    shouldCloseOnSelect: false,
  });

  return { anchorRef: { current: anchorEl }, getItemProps };
};
