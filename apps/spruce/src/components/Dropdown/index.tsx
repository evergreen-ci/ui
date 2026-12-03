import { Component, useRef } from "react";
import { Button } from "@via-ds/components/button";
import { Popover, PopoverFrame, PopoverRoot } from "@via-ds/components/popover";
import { Body } from "@via-ds/components/typography";
import CaretDown from "@via-ds/icons/CaretDown";
import { size } from "@evg-ui/lib/constants/tokens";
import { useDimensions } from "hooks/useDimensions";
import styles from "./index.module.css";

interface DropdownProps {
  buttonRenderer?: () => React.ReactNode;
  buttonText?: string;
  children?: React.ReactNode;
  ["data-testid"]?: string;
  disabled?: boolean;
  id?: string;
  isOpen: boolean;
  onClose?: () => void;
  setIsOpen: (isOpen: boolean) => void;
  useHorizontalPadding?: boolean;
}
const Dropdown: React.FC<DropdownProps> = ({
  buttonRenderer,
  buttonText,
  children,
  "data-testid": dataTestId = "dropdown-button",
  disabled = false,
  id,
  isOpen,
  onClose = () => {},
  setIsOpen,
  useHorizontalPadding = true,
}) => {
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const menuSize = useDimensions(menuButtonRef);
  const menuWidth = menuSize?.width ?? 0;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      onClose();
    }
  };

  return (
    <div className={styles.container} id={id}>
      <PopoverRoot
        align="start"
        isDismissable
        isNonModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        side="bottom"
        triggerType="dialog"
      >
        <Button
          ref={menuButtonRef}
          className={styles.button}
          data-testid={dataTestId}
          isDisabled={disabled}
        >
          <span className={styles.labelWrapper}>
            {buttonRenderer ? (
              buttonRenderer()
            ) : (
              <Body
                className={styles.overflowBody}
                data-testid="dropdown-value"
              >
                {buttonText}
              </Body>
            )}
          </span>
          <CaretDown role="presentation" />
        </Button>
        <Popover>
          <PopoverFrame style={{ width: menuWidth }}>
            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- Stops option clicks from reaching handlers outside the menu through the React tree. */}
            <div
              className={styles.menu}
              data-testid={`${dataTestId}-options`}
              onClick={(e) => e.stopPropagation()}
              style={{
                padding: useHorizontalPadding ? size.xs : `${size.xs} 0`,
              }}
            >
              {children}
            </div>
          </PopoverFrame>
        </Popover>
      </PopoverRoot>
    </div>
  );
};

interface DropdownWithRefProps extends Omit<
  DropdownProps,
  "isOpen" | "setIsOpen"
> {
  ref?: React.Ref<DropdownWithRef>;
}

interface DropdownWithRefState {
  isOpen: boolean;
}
/**
 * DropdownWithRef is a class component that allows the implementer to control its internal state methods with a ref in order to trigger state updates
 */
class DropdownWithRef extends Component<
  DropdownWithRefProps,
  DropdownWithRefState
> {
  constructor(props: DropdownWithRefProps) {
    super(props);
    this.state = {
      isOpen: false,
    };
  }

  setIsOpen = (isOpen: boolean) => {
    this.setState({ isOpen });
  };

  render() {
    const { isOpen } = this.state;
    return (
      <Dropdown {...this.props} isOpen={isOpen} setIsOpen={this.setIsOpen} />
    );
  }
}

export default DropdownWithRef;
