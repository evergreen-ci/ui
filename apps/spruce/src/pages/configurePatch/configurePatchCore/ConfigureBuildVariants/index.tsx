import { useEffect, useMemo, useReducer } from "react";
import { cx } from "@evg-ui/lib/utils/css";
import { array } from "utils";
import BuildVariantCard from "./BuildVariantCard";
import styles from "./index.module.css";
import { buttonPressedReducer } from "./state";
import { MenuItemProps } from "./types";

const { toggleArray } = array;

interface Props {
  variants: MenuItemProps[];
  aliases?: MenuItemProps[];
  selectedBuildVariants: string[];
  setSelectedBuildVariants: (bv: string[]) => void;
  disabled: boolean;
}

export const ConfigureBuildVariants: React.FC<Props> = ({
  aliases,
  disabled,
  selectedBuildVariants,
  setSelectedBuildVariants,
  variants,
}) => {
  const [state, dispatch] = useReducer(buttonPressedReducer, {
    numButtonsPressed: 0,
  });
  const keyDownCb = useMemo(
    () => (e: KeyboardEvent) => {
      if (hotKeys.has(e.key)) {
        dispatch({ type: "increment" });
      }
    },
    [dispatch],
  );
  const keyUpCb = useMemo(
    () => (e: KeyboardEvent) => {
      if (hotKeys.has(e.key)) {
        dispatch({ type: "decrement" });
      }
    },
    [dispatch],
  );
  useEffect(() => {
    window.addEventListener("keydown", keyDownCb);
    window.addEventListener("keyup", keyUpCb);
    return () => {
      window.removeEventListener("keydown", keyDownCb);
      window.removeEventListener("keyup", keyUpCb);
    };
  }, [keyUpCb, keyDownCb]);
  const getClickVariantHandler =
    (variantName: string) =>
    (e: React.MouseEvent): void => {
      if (e.ctrlKey || e.metaKey) {
        const updatedBuildVariants = toggleArray(variantName, [
          ...selectedBuildVariants,
        ]);
        setSelectedBuildVariants(
          updatedBuildVariants.length > 0
            ? updatedBuildVariants
            : [variantName],
        );
      } else if (e.shiftKey) {
        const variantNames = variants.map(({ name }) => name);
        const clickIndex = variantNames.indexOf(variantName);
        const anchorIndex = variants.reduce(
          (accum, { name }, index) =>
            accum > -1 || !selectedBuildVariants.includes(name) ? accum : index,
          -1,
        );
        if (clickIndex === anchorIndex) {
          return;
        }
        const startIndex = anchorIndex < clickIndex ? anchorIndex : clickIndex;
        const endIndex = anchorIndex < clickIndex ? clickIndex : anchorIndex;
        const nextSelectedBuildVariants = Array.from(
          new Set([
            ...variantNames.slice(startIndex, endIndex + 1),
            ...selectedBuildVariants,
          ]),
        );
        setSelectedBuildVariants(nextSelectedBuildVariants);
      } else {
        setSelectedBuildVariants([variantName]);
      }
    };
  return (
    <div
      className={cx(
        disabled && styles.inactive,
        state.numButtonsPressed !== 0 && styles.preventTextSelection,
      )}
      data-testid="build-variant-select-wrapper"
      {...(disabled ? { inert: "" } : {})}
    >
      <BuildVariantCard
        data-testid="build-variant-list-item"
        menuItems={variants}
        onClick={getClickVariantHandler}
        searchLabel="Search build variants"
        selectedMenuItems={selectedBuildVariants}
        title="Select Build Variants"
      />
      {aliases && aliases.length > 0 && (
        <BuildVariantCard
          data-testid="trigger-alias-list-item"
          menuItems={aliases}
          onClick={getClickVariantHandler}
          searchLabel="Search downstream tasks"
          selectedMenuItems={selectedBuildVariants}
          title="Select Downstream Tasks"
        />
      )}
    </div>
  );
};

const hotKeys = new Set(["Meta", "Shift", "Control"]);
