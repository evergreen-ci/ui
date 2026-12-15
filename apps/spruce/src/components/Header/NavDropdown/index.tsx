import { Fragment, useState } from "react";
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

const NavDropdownItem: React.FC<MenuItemType> = ({
  "data-testid": itemDataTestId,
  description,
  href,
  onClick,
  text,
}) => (
  <MenuItem
    data-testid={itemDataTestId}
    href={href}
    onAction={onClick}
    textValue={typeof text === "string" ? text : undefined}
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

  return (
    <MenuRoot isOpen={openMenu} onOpenChange={setOpenMenu}>
      <Button
        className={styles.dropdownButton}
        data-testid={dataTestId}
        variant={ButtonVariant.Tertiary}
      >
        {title}
        <NavDropdownMenuIcon open={openMenu} />
      </Button>
      <MenuPopover>
        <Menu aria-label={title}>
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
                      <NavDropdownItem key={`dropdown_${m.text}`} {...m} />
                    ))}
                  </MenuSection>
                </>
              ) : (
                <NavDropdownItem {...menuItem} />
              )}
            </Fragment>
          ))}
        </Menu>
      </MenuPopover>
    </MenuRoot>
  );
};
