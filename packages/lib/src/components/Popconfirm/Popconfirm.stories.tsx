import { useRef, useState } from "react";
import { Button } from "@via-ds/components/button";
import { Checkbox } from "@via-ds/components/checkbox";
import { CustomMeta, CustomStoryObj } from "test_utils/types";
import { size } from "../../constants/tokens";
import Popconfirm from ".";

export default {
  component: Popconfirm,
  decorators: [
    (Story) => (
      <div style={storyPaddingStyle}>
        <Story />
      </div>
    ),
  ],
} satisfies CustomMeta<typeof Popconfirm>;

export const Default: CustomStoryObj<typeof Popconfirm> = {
  argTypes: {
    confirmText: {
      control: { type: "text" },
    },
    confirmDisabled: {
      control: { type: "boolean" },
    },
    side: {
      control: { type: "select" },
      options: ["top", "bottom", "left", "right"],
    },
    align: {
      control: { type: "select" },
      options: ["start", "center", "end"],
    },
  },
  args: {
    confirmText: "Confirm",
    confirmDisabled: false,
    side: "top",
    align: "center",
    children: "Are you sure you want to perform this action?",
    trigger: <Button size="small">Click to open popconfirm</Button>,
  },
};

export const ConfirmDisabled: CustomStoryObj<typeof Popconfirm> = {
  args: {
    ...Default.args,
    confirmDisabled: true,
  },
};

export const CustomConfirmText: CustomStoryObj<typeof Popconfirm> = {
  args: {
    ...Default.args,
    confirmText: "Yes, I'm sure",
  },
};

export const DifferentPositions: CustomStoryObj<typeof Popconfirm> = {
  render: () => (
    <div style={positionsContainerStyle}>
      <div style={positionWrapperStyle}>
        <Popconfirm
          align="center"
          side="top"
          trigger={<Button size="small">Top Middle</Button>}
        >
          Confirmation message
        </Popconfirm>
      </div>
      <div style={positionWrapperStyle}>
        <Popconfirm
          align="center"
          side="bottom"
          trigger={<Button size="small">Bottom Middle</Button>}
        >
          Confirmation message
        </Popconfirm>
      </div>
      <div style={positionWrapperStyle}>
        <Popconfirm
          align="center"
          side="left"
          trigger={<Button size="small">Left Middle</Button>}
        >
          Confirmation message
        </Popconfirm>
      </div>
      <div style={positionWrapperStyle}>
        <Popconfirm
          align="center"
          side="right"
          trigger={<Button size="small">Right Middle</Button>}
        >
          Confirmation message
        </Popconfirm>
      </div>
    </div>
  ),
};

const OpenPopconfirm: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [open, setOpen] = useState(true);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <div style={openContainerStyle}>
      <Button ref={triggerRef} onPress={() => setOpen(!open)} size="small">
        Open popconfirm
      </Button>
      <Popconfirm
        align="start"
        open={open}
        refEl={triggerRef}
        setOpen={setOpen}
        side="bottom"
      >
        {children}
      </Popconfirm>
    </div>
  );
};

export const OpenWithCheckbox: CustomStoryObj<typeof Popconfirm> = {
  render: () => (
    <OpenPopconfirm>
      Unschedule all tasks?
      <Checkbox defaultSelected>Abort tasks that have already started</Checkbox>
    </OpenPopconfirm>
  ),
};

export const OpenWithLongMessage: CustomStoryObj<typeof Popconfirm> = {
  render: () => (
    <OpenPopconfirm>
      Detach this volume
      e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b857 from host
      7f909d47566126bd39a05c1a5bd5d111c2e68de3830a8be414c18c231a47f4fc?
    </OpenPopconfirm>
  ),
};

const positionsContainerStyle = {
  display: "flex",
  flexWrap: "wrap" as const,
  gap: size.l,
};

const positionWrapperStyle = {
  margin: size.m,
};

const storyPaddingStyle = {
  padding: "160px 24px",
};

const openContainerStyle = {
  minHeight: "240px",
  padding: size.m,
};
