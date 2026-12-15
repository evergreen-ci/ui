import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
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
  (protection) => {
    render(
      <SpruceForm
        formData={{ tasks: [] }}
        schema={schema}
        uiSchema={{
          tasks: { "ui:widget": "ComboboxWidget", [protection]: true },
        }}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Tasks" })).toBeDisabled();
  },
);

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
      formData={{ priorities: [1] }}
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
  await user.type(input, "2");
  await user.click(await screen.findByRole("option", { name: "2" }));
  expect(onChange.mock.lastCall?.[0].formData.priorities).toEqual([1, 2]);
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "Remove 1" }));
  expect(onChange.mock.lastCall?.[0].formData.priorities).toEqual([2]);
});
