import { useState } from "react";
import { TextInput } from "@leafygreen-ui/text-input";
import { labelValue } from "@rjsf/utils";
import { CharKey } from "@evg-ui/lib/constants/keys";
import { cx } from "@evg-ui/lib/utils/css";
import { PlusButton } from "components/Buttons";
import FilterChips from "../../FilterChips/index";
import ElementWrapper from "../ElementWrapper";
import styles from "./ChipInput.module.css";
import { SpruceWidgetProps } from "./types";

export const ChipInput: React.FC<SpruceWidgetProps> = ({
  disabled,
  hideLabel,
  label,
  onChange,
  options,
  readonly,
  value = [],
}) => {
  const [text, setText] = useState("");
  const {
    "data-testid": dataTestId,
    description,
    elementWrapperCSS,
    elementWrapperClassName,
  } = options;
  const isDisabled = disabled || readonly;
  const widgetLabel = labelValue(label, hideLabel, "") ?? "";
  const chips = value.map((v: string) => ({
    key: v,
    value: v,
  }));
  const handleAdd = () => {
    onChange([...value, text]);
    setText("");
  };
  const removeChip = (chip: string) => {
    const newItems = value.filter((v: string) => v !== chip);
    onChange(newItems);
  };
  return (
    <ElementWrapper
      className={cx(styles.chipLayout, elementWrapperClassName)}
      css={elementWrapperCSS}
    >
      <div className={styles.inputWrapper}>
        <TextInput
          className={styles.textInput}
          data-testid={dataTestId}
          description={description}
          disabled={isDisabled}
          label={widgetLabel}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === CharKey.Enter && text && handleAdd()}
          value={text}
        />
        <PlusButton
          aria-label="Add"
          isDisabled={isDisabled || text.trim().length === 0}
          onPress={handleAdd}
          variant="primary"
        />
      </div>
      {chips.length > 0 && (
        <FilterChips
          chips={chips}
          onClearAll={() => onChange([])}
          onRemove={(chip) => removeChip(chip.value)}
          showValueOnly
          truncateChipLength={100}
        />
      )}
    </ElementWrapper>
  );
};
