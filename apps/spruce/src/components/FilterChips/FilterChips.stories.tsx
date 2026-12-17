import { useState } from "react";
import { Button } from "@leafygreen-ui/button";
import { TextInput } from "@leafygreen-ui/text-input";
import { expect, userEvent, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { toSentenceCase } from "@evg-ui/lib/utils/string";
import { FilterChipType } from "./FilterChip";
import styles from "./FilterChips.stories.module.css";
import FilterChips from ".";

export default {
  component: FilterChips,
} satisfies CustomMeta<typeof FilterChips>;

export const Default: CustomStoryObj<typeof FilterChips> = {
  render: () => <ChipContainer />,
};

export const Overflow: CustomStoryObj<typeof FilterChips> = {
  render: () => (
    <ChipContainer
      initialChips={Array.from({ length: 10 }, (_, index) => ({
        key: "task",
        title: "Task",
        value: `integration-test-${index + 1}`,
      }))}
    />
  ),
};

export const OverflowDialog: CustomStoryObj<typeof FilterChips> = {
  ...Overflow,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "see 2 more" }),
    );
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      "dialog",
      { name: "Applied Filters" },
    );
    await expect(dialog).toBeVisible();
  },
};

export const LongValues: CustomStoryObj<typeof FilterChips> = {
  render: () => (
    <ChipContainer
      initialChips={[
        {
          key: "task",
          title: "Task",
          glyph: "String",
          value: "integration-test-with-a-very-long-unbroken-name",
        },
      ]}
    />
  ),
};

const ChipContainer = ({
  initialChips = [{ key: "test", value: "test", title: "Test" }],
}: {
  initialChips?: FilterChipType[];
}) => {
  const [chips, setChips] = useState(initialChips);

  const addChip = (key: string, value: string) => {
    setChips([...chips, { key, value, title: toSentenceCase(key) }]);
  };
  const removeChip = (chip: FilterChipType) => {
    setChips(chips.filter((c) => c.key !== chip.key || c.value !== chip.value));
  };
  const onClearAll = () => {
    setChips([]);
  };

  return (
    <div>
      <FilterChips
        chips={chips}
        onClearAll={onClearAll}
        onRemove={removeChip}
      />
      <FilterChipInput onAdd={addChip} />
    </div>
  );
};

// Must use a separate input component to dynamically add chips
// Since leafygreen knobs rerender the component on every change
const FilterChipInput = ({
  onAdd,
}: {
  onAdd: (key: string, value: string) => void;
}) => {
  const [chipKey, setChipKey] = useState("");
  const [chipValue, setChipValue] = useState("");

  const handleAdd = () => {
    onAdd(chipKey, chipValue);
    setChipKey("");
    setChipValue("");
  };
  return (
    <div>
      <TextInput
        label="key"
        onChange={(e) => setChipKey(e.target.value)}
        placeholder="key"
        value={chipKey}
      />
      <TextInput
        label="value"
        onChange={(e) => setChipValue(e.target.value)}
        placeholder="value"
        value={chipValue}
      />
      <Button className={styles.addButton} onClick={handleAdd}>
        Add
      </Button>
    </div>
  );
};
