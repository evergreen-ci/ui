import { ReactNode, forwardRef } from "react";
import { TextField, TextFieldProps } from "@via-ds/components/text-field";
import { cx } from "../../utils/css";
import styles from "./index.module.css";

export type TextInputWithGlyphProps = {
  className?: string;
  leading?: ReactNode;
  persistentPlaceholder?: ReactNode;
  trailing?: ReactNode;
} & Omit<TextFieldProps, "children" | "className">;

export const TextInputWithGlyph = forwardRef<
  HTMLInputElement,
  TextInputWithGlyphProps
>((props, ref) => {
  const { className, leading, persistentPlaceholder, trailing, ...rest } =
    props;
  return (
    <TextField
      ref={ref}
      className={cx(
        styles.field,
        persistentPlaceholder ? styles.withPlaceholder : undefined,
        className,
      )}
      {...rest}
    >
      {leading && (
        <span className={styles.leading} slot="leading">
          {leading}
        </span>
      )}
      {persistentPlaceholder && (
        <span aria-hidden="true" className={styles.persistentPlaceholder}>
          {persistentPlaceholder}
        </span>
      )}
      {trailing && (
        <span className={styles.trailing} slot="trailing">
          {trailing}
        </span>
      )}
    </TextField>
  );
});

TextInputWithGlyph.displayName = "TextInputWithGlyph";
