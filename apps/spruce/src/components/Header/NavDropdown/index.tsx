import { Fragment, useCallback, useState } from "react";
import {
  Header,
  Menu,
  MenuItem,
  MenuPopover,
  MenuRoot,
  MenuSection,
  MenuSeparator,
  Text,
} from "@via-ds/components";
import { Button } from "@via-ds/components/button";
import { Icon } from "@evg-ui/lib/components/Icon";
import styles from "./index.module.css";

const NavDropdownMenuIcon: React.FC<{ open: boolean }> = ({ open }) => (
  <Icon glyph={open ? "CaretUp" : "CaretDown"} role="presentation" />
);

export interface MenuItemType {
  "data-testid"?: string;
  description?: string;
  text: string | React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface MenuGroupType {
  text: string;
  items: MenuItemType[];
}

const isMenuGroup = (
  entry: MenuItemType | MenuGroupType,
): entry is MenuGroupType => "items" in entry;

interface NavDropdownItemType extends MenuItemType {
  closeMenu: () => void;
}

const NavDropdownItem: React.FC<NavDropdownItemType> = ({
  closeMenu,
  "data-testid": itemDataTestId,
  description,
  href,
  text,
  ...rest
}) => (
  <MenuItem
    {...rest}
    data-testid={itemDataTestId}
    href={href}
    onClick={closeMenu}
  >
    <Text slot="label">{text}</Text>
    {description ? <Text slot="description">{description}</Text> : null}
  </MenuItem>
);

interface NavDropdownProps {
  dataTestId?: string;
  menuItems: (MenuItemType | MenuGroupType)[];
  title: string;
}

export const NavDropdown: React.FC<NavDropdownProps> = ({
  dataTestId,
  menuItems,
  title,
}) => {
  const [openMenu, setOpenMenu] = useState(false);

  const handleClose = useCallback(
    (handleClick: MenuItemType["onClick"]) => () => {
      handleClick?.();
      setOpenMenu(false);
    },
    [],
  );

  return (
    <MenuRoot>
      <Button
        className={styles.dropdownButton}
        data-testid={dataTestId}
        variant="tertiary"
      >
        {title}
        <NavDropdownMenuIcon open={openMenu} />
      </Button>
      <MenuPopover>
        <Menu>
          {menuItems.map((menuItem) => (
            <Fragment key={`dropdown_${menuItem.text}`}>
              {isMenuGroup(menuItem) ? (
                <>
                  <MenuSeparator />
                  <MenuSection>
                    <Header>
                      <Text slot="heading">{menuItem.text}</Text>
                    </Header>
                    {menuItem.items.map((m) => (
                      <NavDropdownItem
                        key={`dropdown_${m.text}`}
                        closeMenu={handleClose(m.onClick)}
                        {...m}
                      />
                    ))}
                  </MenuSection>
                </>
              ) : (
                <NavDropdownItem
                  closeMenu={handleClose(menuItem.onClick)}
                  {...menuItem}
                />
              )}
            </Fragment>
          ))}
        </Menu>
      </MenuPopover>
    </MenuRoot>
  );
};
