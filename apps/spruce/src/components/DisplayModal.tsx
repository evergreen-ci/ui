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
    "data-testid"?: string;
    subtitle?: ReactNode;
    title: ReactNode;
  };

export const DisplayModal: React.FC<DisplayModalProps> = ({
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
        <Text data-testid="modal-title" slot="title">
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
