import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { SpruceForm } from "..";

const schema = {
  type: "object",
  properties: {
    persistent: {
      type: "boolean",
      title: "Host lifetime",
      oneOf: [
        {
          const: false,
          title: "Temporary",
          description: "Expires after seven days",
        },
        { const: true, title: "Persistent" },
      ],
    },
  },
} satisfies React.ComponentProps<typeof SpruceForm>["schema"];

for (const widget of ["RadioWidget", "RadioBoxWidget"]) {
  describe(widget, () => {
    it("keeps boolean form values when selecting an option", async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(
        <SpruceForm
          formData={{ persistent: false }}
          onChange={onChange}
          schema={schema}
          uiSchema={{ persistent: { "ui:widget": widget } }}
        />,
      );
      expect(
        screen.getByRole("radiogroup", { name: "Host lifetime" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("radio", { name: /Temporary/ })).toBeChecked();
      await user.click(screen.getByRole("radio", { name: "Persistent" }));
      expect(onChange.mock.lastCall?.[0].formData).toEqual({
        persistent: true,
      });
      expect(screen.getByRole("radio", { name: "Persistent" })).toBeChecked();
    });

    it.each(["ui:disabled", "ui:readonly"])(
      "protects %s fields",
      (protection) => {
        render(
          <SpruceForm
            formData={{ persistent: false }}
            schema={schema}
            uiSchema={{
              persistent: { "ui:widget": widget, [protection]: true },
            }}
          />,
        );
        for (const radio of screen.getAllByRole("radio")) {
          expect(radio).toBeDisabled();
        }
      },
    );

    it("disables an enum option without disabling the selected value", () => {
      render(
        <SpruceForm
          formData={{ persistent: false }}
          schema={schema}
          uiSchema={{
            persistent: { "ui:widget": widget, "ui:enumDisabled": [true] },
          }}
        />,
      );
      expect(screen.getByRole("radio", { name: "Persistent" })).toBeDisabled();
      expect(screen.getByRole("radio", { name: /Temporary/ })).toBeEnabled();
    });
  });
}
