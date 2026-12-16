import { useMemo, useState } from "react";
import {
  Badge,
  BadgeVariant,
  SearchField,
  Size,
  Text,
  TextStyle,
} from "@via-ds/components";
import { cx } from "@evg-ui/lib/utils/css";
import { SiderCard } from "components/styles";
import { Divider } from "components/styles/Divider";
import styles from "./BuildVariantCard.module.css";
import type { MenuItemProps } from "./types";

interface BuildVariantCardProps {
  "data-testid": string;
  onClick: (variantName: string) => React.MouseEventHandler<HTMLDivElement>;
  menuItems: MenuItemProps[];
  searchLabel: string;
  selectedMenuItems: string[];
  title: string;
}

const BuildVariantCard: React.FC<BuildVariantCardProps> = ({
  "data-testid": dataTestId,
  menuItems,
  onClick,
  searchLabel,
  selectedMenuItems,
  title,
}) => {
  const [searchValue, setSearchValue] = useState("");

  const filteredMenuItems = useMemo(
    () => getVisibleItems(menuItems, searchValue),
    [menuItems, searchValue],
  );

  return (
    <SiderCard className={styles.siderCardNoSidePadding}>
      <div className={styles.cardSidePadding}>
        <div className={styles.titleContainer}>
          <Text className={styles.emphasized}>{title}</Text>
        </div>
        <Text textStyle={TextStyle.description}>
          Use Shift + Click to edit multiple variants simultaneously.
        </Text>
        <SearchField
          aria-label={searchLabel}
          className={styles.searchInput}
          onChange={setSearchValue}
          placeholder={`${searchLabel} regex`}
          size={Size.Small}
          value={searchValue}
        />
        <Divider />
      </div>
      <div className={styles.scrollableContainer}>
        {filteredMenuItems.map(({ displayName, name, taskCount }) => {
          const isSelected = selectedMenuItems.includes(name);
          return (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- pre-existing violation, surfaced by the Emotion conversion
            <div
              key={name}
              className={cx(
                styles.buildVariant,
                styles.cardSidePadding,
                isSelected && styles.selected,
              )}
              data-selected={isSelected}
              data-testid={dataTestId}
              onClick={onClick(name)}
            >
              <div className={styles.variantName}>
                <Text
                  className={
                    isSelected || taskCount > 0 ? styles.emphasized : undefined
                  }
                >
                  {displayName}
                </Text>
              </div>
              {taskCount > 0 && (
                <Badge
                  className={styles.badge}
                  data-testid="task-count-badge"
                  variant={BadgeVariant.Status}
                >
                  {taskCount}
                </Badge>
              )}
            </div>
          );
        })}
      </div>
    </SiderCard>
  );
};

const getVisibleItems = (items: MenuItemProps[], filter: string) =>
  items.filter((item) => {
    try {
      const regex = new RegExp(filter, "i");
      return regex.test(item.displayName) || regex.test(item.name);
    } catch {
      // If invalid regex, fallback to substring match
      const val = filter.toLowerCase();
      return (
        item.displayName.toLowerCase().includes(val) ||
        item.name.toLowerCase().includes(val)
      );
    }
  });

export default BuildVariantCard;
