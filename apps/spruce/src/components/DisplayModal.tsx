import { ReactNode } from "react";
import {
  Dialog,
  DialogProps,
  DialogRoot,
  DialogRootProps,
} from "@via-ds/components/dialog";
import { Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import styles from "./DisplayModal.module.css";

type DisplayModalProps = Pick<DialogProps, "children" | "size"> &
  Pick<DialogRootProps, "isOpen" | "onOpenChange"> & {
    autoFocusTitle?: boolean;
    "data-testid"?: string;
    subtitle?: ReactNode;
    title: ReactNode;
  };

export const DisplayModal: React.FC<DisplayModalProps> = ({
  autoFocusTitle = false,
  children,
  "data-testid": dataTestId,
  isOpen,
  onOpenChange,
  size,
  subtitle,
  title,
}) => (
  <DialogRoot isOpen={isOpen} onOpenChange={onOpenChange}>
    <Dialog className={styles.dialog} data-testid={dataTestId} size={size}>
      <Header>
        <Text
          ref={(heading) => {
            // The native dialog reads this attribute when showModal() runs.
            heading?.toggleAttribute("autofocus", autoFocusTitle);
          }}
          data-testid="modal-title"
          slot="title"
          tabIndex={autoFocusTitle ? -1 : undefined}
        >
          {title}
        </Text>
        {subtitle && (
          <Text data-testid="modal-subtitle" slot="description">
            {subtitle}
          </Text>
        )}
      </Header>
      {children}
    </Dialog>
  </DialogRoot>
);
