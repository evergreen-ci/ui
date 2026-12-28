import { ErrorSchemaBuilder } from "@rjsf/utils";
import { render, screen, userEvent, within } from "@evg-ui/lib/test_utils";
import { SpruceForm } from "..";

const schema = {
  type: "object",
  properties: {
    tasks: {
      type: "array",
      title: "Tasks",
      uniqueItems: true,
      items: {
        type: "string",
        enum: ["compile", "unit tests", "integration tests"],
      },
    },
  },
} satisfies React.ComponentProps<typeof SpruceForm>["schema"];

it("retains multiple selected values and allows deselecting all of them", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ tasks: ["compile"] }}
      onChange={onChange}
      schema={schema}
      uiSchema={{ tasks: { "ui:widget": "ComboboxWidget" } }}
    />,
  );
  const input = screen.getByRole("combobox", { name: "Tasks" });
  await user.click(input);
  await user.type(input, "unit");
  await user.click(await screen.findByRole("option", { name: "unit tests" }));
  expect(onChange.mock.lastCall?.[0].formData.tasks).toEqual([
    "compile",
    "unit tests",
  ]);
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "Remove unit tests" }));
  expect(onChange.mock.lastCall?.[0].formData.tasks).toEqual(["compile"]);
  await user.click(screen.getByRole("button", { name: "Remove compile" }));
  expect(onChange.mock.lastCall?.[0].formData.tasks).toEqual([]);
});

it.each(["ui:disabled", "ui:readonly"])(
  "protects %s combobox fields",
  async (protection) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SpruceForm
        formData={{ tasks: ["compile"] }}
        onChange={onChange}
        schema={schema}
        uiSchema={{
          tasks: { "ui:widget": "ComboboxWidget", [protection]: true },
        }}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Tasks" })).toBeDisabled();
    const chip = screen.getByRole("row", { name: "compile" });
    expect(chip).toBeVisible();
    expect(chip).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.queryByRole("button", { name: "Remove compile" }),
    ).not.toBeInTheDocument();
    await user.tab();
    expect(chip).not.toHaveFocus();
    await user.keyboard("{Delete}{Backspace}");
    expect(onChange).not.toHaveBeenCalled();
  },
);

it("keeps help text visible when the UI schema hides field errors", () => {
  render(
    <SpruceForm
      extraErrors={
        new ErrorSchemaBuilder().setErrors(
          ["Select a different task."],
          "tasks",
        ).ErrorSchema
      }
      formData={{ tasks: ["compile"] }}
      schema={schema}
      uiSchema={{
        tasks: {
          "ui:widget": "ComboboxWidget",
          "ui:hideError": true,
          "ui:description": "Choose one or more tasks.",
        },
      }}
    />,
  );
  expect(screen.getByText("Choose one or more tasks.")).toBeVisible();
  expect(
    screen.queryByText("Select a different task."),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: "Tasks" })).not.toBeInvalid();
});

it("uses a scalar Select for a single enum field", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ task: "compile" }}
      onChange={onChange}
      schema={{
        type: "object",
        properties: {
          task: {
            type: ["string", "null"],
            title: "Task",
            enum: ["compile", "test", null],
          },
        },
      }}
      uiSchema={{ task: { "ui:widget": "ComboboxWidget" } }}
    />,
  );
  const select = screen.getByRole("button", { name: /Task/ });
  await user.click(select);
  await user.click(await screen.findByRole("option", { name: "test" }));
  expect(onChange.mock.lastCall?.[0].formData.task).toBe("test");
  await user.click(select);
  await user.click(await screen.findByRole("option", { name: "null" }));
  expect(onChange.mock.lastCall?.[0].formData.task).toBeNull();
});

it("prevents selecting disabled enum values", async () => {
  const user = userEvent.setup();
  render(
    <SpruceForm
      formData={{ tasks: [] }}
      schema={schema}
      uiSchema={{
        tasks: {
          "ui:widget": "ComboboxWidget",
          "ui:enumDisabled": ["integration tests"],
        },
      }}
    />,
  );
  const input = screen.getByRole("combobox", { name: "Tasks" });
  await user.type(input, "integration");
  expect(
    await screen.findByRole("option", { name: "integration tests" }),
  ).toHaveAttribute("aria-disabled", "true");
});

it("preserves numeric enum values when selecting and removing items", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ priorities: [2] }}
      onChange={onChange}
      schema={{
        type: "object",
        properties: {
          priorities: {
            type: "array",
            title: "Priorities",
            uniqueItems: true,
            items: { type: "number", enum: [1, 2] },
          },
        },
      }}
      uiSchema={{ priorities: { "ui:widget": "ComboboxWidget" } }}
    />,
  );
  const input = screen.getByRole("combobox", { name: "Priorities" });
  await user.click(input);
  await user.type(input, "1");
  await user.click(await screen.findByRole("option", { name: "1" }));
  expect(onChange.mock.lastCall?.[0].formData.priorities).toEqual([2, 1]);
  await user.keyboard("{Escape}");
  const chips = within(screen.getByRole("grid")).getAllByRole("row");
  expect(chips.map((chip) => chip.textContent)).toEqual(["2", "1"]);
  await user.click(screen.getByRole("button", { name: "Remove 2" }));
  expect(onChange.mock.lastCall?.[0].formData.priorities).toEqual([1]);
});

it("preserves null as a selected value in a nullable enum", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ modes: ["default"] }}
      onChange={onChange}
      schema={{
        type: "object",
        properties: {
          modes: {
            type: "array",
            title: "Modes",
            uniqueItems: true,
            items: { type: ["string", "null"], enum: ["default", null] },
          },
        },
      }}
      uiSchema={{ modes: { "ui:widget": "ComboboxWidget" } }}
    />,
  );
  await user.click(screen.getByRole("combobox", { name: "Modes" }));
  await user.click(await screen.findByRole("option", { name: "null" }));
  expect(onChange.mock.lastCall?.[0].formData.modes).toEqual(["default", null]);
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "Remove default" }));
  expect(onChange.mock.lastCall?.[0].formData.modes).toEqual([null]);
});

it("clears the displayed option after deselecting a single enum field", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{}}
      onChange={onChange}
      schema={{
        type: "object",
        properties: {
          task: { type: "string", title: "Task", enum: ["compile", "test"] },
        },
      }}
      uiSchema={{
        task: { "ui:widget": "ComboboxWidget", "ui:placeholder": "Pick one" },
      }}
    />,
  );
  const select = screen.getByRole("button", { name: /Task/ });
  await user.click(select);
  await user.click(await screen.findByRole("option", { name: "test" }));
  expect(onChange.mock.lastCall?.[0].formData.task).toBe("test");
  await user.click(select);
  await user.click(await screen.findByRole("option", { name: "Pick one" }));
  expect(onChange.mock.lastCall?.[0].formData.task).toBeUndefined();
  expect(select).toHaveTextContent("Pick one");
});
