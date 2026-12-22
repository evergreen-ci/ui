import { useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import { Menu, MenuItem, MenuPopover, MenuRoot } from "@via-ds/components/menu";
import { Size } from "@via-ds/components/types";
import Plus from "@via-ds/icons/Plus";
import { useParams } from "react-router-dom";
import { slugs } from "constants/routes";
import {
  UserDistroSettingsPermissionsQuery,
  UserDistroSettingsPermissionsQueryVariables,
} from "gql/generated/types";
import { USER_DISTRO_SETTINGS_PERMISSIONS } from "gql/queries";
import { CopyModal } from "./CopyModal";
import { CreateModal } from "./CreateModal";
import styles from "./NewDistroButton.module.css";

export const NewDistroButton: React.FC = () => {
  const { [slugs.distroId]: distroId } = useParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const { data } = useQuery<
    UserDistroSettingsPermissionsQuery,
    UserDistroSettingsPermissionsQueryVariables
  >(
    USER_DISTRO_SETTINGS_PERMISSIONS,
    distroId
      ? {
          variables: { distroId },
        }
      : skipToken,
  );
  const canCreateDistro = data?.user?.permissions?.canCreateDistro ?? false;

  if (!canCreateDistro) {
    return null;
  }

  return (
    <>
      <MenuRoot isOpen={menuOpen} onOpenChange={setMenuOpen}>
        <Button
          className={styles.trigger}
          size={Size.Small}
          variant={ButtonVariant.Primary}
        >
          <Plus role="presentation" slot="icon" />
          New distro
        </Button>
        <MenuPopover>
          <Menu aria-label="New distro options">
            <MenuItem
              id="create-distro"
              onAction={() => {
                setMenuOpen(false);
                setCreateModalOpen(true);
              }}
            >
              Create new distro
            </MenuItem>
            <MenuItem
              id="copy-distro"
              onAction={() => {
                setMenuOpen(false);
                setCopyModalOpen(true);
              }}
            >
              Copy distro
            </MenuItem>
          </Menu>
        </MenuPopover>
      </MenuRoot>
      <CopyModal
        handleClose={() => setCopyModalOpen(false)}
        open={copyModalOpen}
      />
      <CreateModal
        handleClose={() => setCreateModalOpen(false)}
        open={createModalOpen}
      />
    </>
  );
};
