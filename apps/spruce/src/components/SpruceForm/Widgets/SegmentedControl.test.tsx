import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { SpruceForm } from "..";

const schema = {
  type: "object",
  properties: {
    schedule: {
      type: "string",
      title: "Schedule type",
      enum: ["daily", "weekly"],
    },
  },
} satisfies React.ComponentProps<typeof SpruceForm>["schema"];

it.each(["ui:disabled", "ui:readonly"])(
  "protects %s segmented controls",
  (protection) => {
    render(
      <SpruceForm
        formData={{ schedule: "daily" }}
        schema={schema}
        uiSchema={{
          schedule: {
            "ui:widget": "SegmentedControlWidget",
            [protection]: true,
          },
        }}
      />,
    );
    expect(screen.getByRole("radio", { name: "daily" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "weekly" })).toBeDisabled();
  },
);

it("preserves a selected option when it is pressed again and disables enum options", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ schedule: "daily" }}
      onChange={onChange}
      schema={schema}
      uiSchema={{
        schedule: {
          "ui:widget": "SegmentedControlWidget",
          "ui:enumDisabled": ["weekly"],
        },
      }}
    />,
  );
  const daily = screen.getByRole("radio", { name: "daily" });
  await user.click(daily);
  expect(daily).toHaveAttribute("aria-checked", "true");
  expect(onChange.mock.lastCall?.[0].formData).toEqual({ schedule: "daily" });
  expect(screen.getByRole("radio", { name: "weekly" })).toBeDisabled();
});
