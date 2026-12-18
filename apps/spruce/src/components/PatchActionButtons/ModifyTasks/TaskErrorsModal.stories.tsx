import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { userEvent, within } from "storybook/test";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { TaskError } from "gql/generated/types";
import { TaskErrorsModal } from "./TaskErrorsModal";

const getTaskErrors = (count: number): TaskError[] =>
  Array.from({ length: count }, (_, i) => ({
    taskId: `evergreen_ubuntu2204_test_service_patch_5e823e1f28baeaa22ae00823d83e03082cd148ab_${i}`,
    reason: "cannot modify GitHub merge queue task",
  }));

export default {
  component: TaskErrorsModal,
} satisfies CustomMeta<typeof TaskErrorsModal>;

const openModal = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await userEvent.click(
    within(canvasElement).getByRole("button", { name: "Open modal" }),
  );
};

const ModalWithTrigger: React.FC<{ taskErrors: TaskError[] }> = ({
  taskErrors,
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open modal</Button>
      <TaskErrorsModal open={open} setOpen={setOpen} taskErrors={taskErrors} />
    </>
  );
};

export const Default: CustomStoryObj<typeof TaskErrorsModal> = {
  play: openModal,
  render: () => <ModalWithTrigger taskErrors={getTaskErrors(3)} />,
};

export const Paginated: CustomStoryObj<typeof TaskErrorsModal> = {
  play: openModal,
  render: () => <ModalWithTrigger taskErrors={getTaskErrors(120)} />,
};
