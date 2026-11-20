import { useState } from "react";
import { Button, ButtonVariant } from "@via-ds/components/button";
import {
  Menu,
  MenuItem,
  MenuPopover,
  MenuRoot,
  MenuSection,
  MenuSeparator,
} from "@via-ds/components/menu";
import { Header } from "@via-ds/components/structure";
import { Text } from "@via-ds/components/typography";
import { To, createPath } from "react-router-dom";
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
  to?: To;
  onClick?: () => void;
}

export interface MenuGroupType {
  text: string;
  menuItems: MenuItemType[];
}

const getItemHref = ({ href, to }: MenuItemType) => {
  if (to === undefined) {
    return href;
  }
  return typeof to === "string" ? to : createPath(to);
};

const renderMenuItem = (menuItem: MenuItemType) => {
  const id = menuItem["data-testid"] ?? `dropdown_${menuItem.text}`;
  return (
    <MenuItem
      key={id}
      data-testid={menuItem["data-testid"]}
      href={getItemHref(menuItem)}
      id={id}
      onAction={menuItem.onClick}
      textValue={typeof menuItem.text === "string" ? menuItem.text : undefined}
    >
      {menuItem.description ? (
        <>
          <Text slot="label">{menuItem.text}</Text>
          <Text slot="description">{menuItem.description}</Text>
        </>
      ) : (
        menuItem.text
      )}
    </MenuItem>
  );
};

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

  return (
    <MenuRoot isOpen={openMenu} onOpenChange={setOpenMenu}>
      <Button
        className={styles.navDropdownTitle}
        data-testid={dataTestId}
        variant={ButtonVariant.Tertiary}
      >
        {title}
        <NavDropdownMenuIcon open={openMenu} />
      </Button>
      <MenuPopover>
        <Menu aria-label={title}>
          {menuItems.flatMap((menuItem) =>
            "menuItems" in menuItem
              ? [
                  <MenuSeparator key={`separator_${menuItem.text}`} />,
                  <MenuSection
                    key={`section_${menuItem.text}`}
                    id={`section_${menuItem.text}`}
                  >
                    <Header>
                      <Text slot="heading">{menuItem.text}</Text>
                    </Header>
                    {menuItem.menuItems.map(renderMenuItem)}
                  </MenuSection>,
                ]
              : [renderMenuItem(menuItem)],
          )}
        </Menu>
      </MenuPopover>
    </MenuRoot>
  );
};
