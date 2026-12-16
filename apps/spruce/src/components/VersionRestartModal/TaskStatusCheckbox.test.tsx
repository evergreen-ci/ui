import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { TaskStatusCheckbox } from "./TaskStatusCheckbox";

it("selects only the task whose label is clicked", async () => {
  const user = userEvent.setup();
  const selectCompile = vi.fn();
  const selectLint = vi.fn();
  render(
    <>
      <TaskStatusCheckbox
        checked={false}
        displayName="compile"
        onClick={selectCompile}
        status="success"
        taskId="compile-task"
      />
      <TaskStatusCheckbox
        checked={false}
        displayName="lint"
        onClick={selectLint}
        status="success"
        taskId="lint-task"
      />
    </>,
  );

  expect(
    screen.getByRole("checkbox", { name: /compile$/ }),
  ).toBeInTheDocument();
  expect(screen.getByRole("checkbox", { name: /lint$/ })).toBeInTheDocument();
  await user.click(screen.getByText("lint"));
  expect(selectLint).toHaveBeenCalledOnce();
  expect(selectCompile).not.toHaveBeenCalled();
});
