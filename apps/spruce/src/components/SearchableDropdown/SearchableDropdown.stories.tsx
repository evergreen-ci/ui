import { useState } from "react";
import { userEvent, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import SearchableDropdown, { SearchableDropdownProps } from ".";

export default {
  component: SearchableDropdown,
} satisfies CustomMeta<typeof SearchableDropdown>;

export const Default: CustomStoryObj<SearchableDropdownProps<string>> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByTestId("searchable-dropdown"),
    );
  },
  render: (args) => <Dropdown options={["1", "2", "3"]} {...args} />,
  args: {
    disabled: false,
    label: "Searchable Dropdown",
  },
};

export const CustomOption: CustomStoryObj<
  SearchableDropdownProps<{ label: string; value: string }>
> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByTestId("searchable-dropdown"),
    );
  },
  render: (args) => (
    <Dropdown
      label="Custom option select"
      // @ts-expect-error: FIXME. This comment was added by an automated script.
      optionRenderer={(option, onClick) => (
        <button
          key={option.value}
          onClick={() => onClick(option.value)}
          type="button"
        >
          {option.label}
        </button>
      )}
      options={[
        {
          label: "Option 1",
          value: "1",
        },
        {
          label: "Option 2",
          value: "2",
        },
        {
          label: "Option 3",
          value: "3",
        },
      ]}
      {...args}
    />
  ),
};

// @ts-expect-error: FIXME. This comment was added by an automated script.
const Dropdown = (props) => {
  const [value, setValue] = useState([]);
  return <SearchableDropdown {...props} onChange={setValue} value={value} />;
};
