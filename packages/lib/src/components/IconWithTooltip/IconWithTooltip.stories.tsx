import tokens from "@via-ds/tokens";
import { IconProps, localGlyphs, sizeMap, viaGlyphs } from "components/Icon";
import { CustomMeta, CustomStoryObj } from "test_utils/types";
import styles from "./IconWithTooltip.stories.module.css";
import IconWithTooltip from ".";

const glyphNames = [
  ...Object.keys(viaGlyphs),
  ...Object.keys(localGlyphs),
].sort() as IconProps["glyph"][];

export default {
  component: IconWithTooltip,
} satisfies CustomMeta<typeof IconWithTooltip>;

export const Default: CustomStoryObj<typeof IconWithTooltip> = {
  argTypes: {
    fill: {
      control: "color",
    },
    size: {
      control: { type: "select" },
      options: Object.values(sizeMap),
    },
    children: {
      control: { type: "text" },
    },
  },
  args: {
    fill: tokens.color.green[700].$value,
    size: sizeMap.medium,
    children: "Tooltip Text",
  },
  render: ({ children, ...rest }) => (
    <div className={styles.container}>
      {glyphNames.map((name) => (
        <div key={name} className={styles.iconContainer}>
          <IconWithTooltip {...rest} glyph={name}>
            {children}
          </IconWithTooltip>
          <span>{name}</span>
        </div>
      ))}
    </div>
  ),
};
