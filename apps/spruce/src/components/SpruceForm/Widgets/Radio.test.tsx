import { render, screen, userEvent, within } from "@evg-ui/lib/test_utils";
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
    it.each([
      { type: "number" as const, values: [0, 2], initial: 0, selected: 2 },
      {
        type: "string" as const,
        values: ["0", "2"],
        initial: "0",
        selected: "2",
      },
    ])(
      "preserves $type enum values",
      async ({ initial, selected, type, values }) => {
        const onChange = vi.fn();
        const user = userEvent.setup();
        render(
          <SpruceForm
            formData={{ choice: initial }}
            onChange={onChange}
            schema={{
              type: "object",
              properties: {
                choice: {
                  type,
                  title: "Choice",
                  oneOf: [
                    { const: values[0], title: "First" },
                    { const: values[1], title: "Second" },
                  ],
                },
              },
            }}
            uiSchema={{ choice: { "ui:widget": widget } }}
          />,
        );
        expect(screen.getByRole("radio", { name: "First" })).toBeChecked();
        await user.click(screen.getByRole("radio", { name: "Second" }));
        expect(onChange.mock.lastCall?.[0].formData).toEqual({
          choice: selected,
        });
      },
    );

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
    it("keeps separate groups independent when their labels match", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const choice = {
        type: "boolean" as const,
        title: "Override aliases",
        oneOf: [
          { const: false, title: "Default" },
          { const: true, title: "Override" },
        ],
      };
      render(
        <SpruceForm
          formData={{ aliases: false, triggers: true }}
          onChange={onChange}
          schema={{
            type: "object",
            properties: { aliases: choice, triggers: choice },
          }}
          uiSchema={{
            aliases: { "ui:widget": widget, "ui:data-testid": "alias-choice" },
            triggers: {
              "ui:widget": widget,
              "ui:data-testid": "trigger-choice",
            },
          }}
        />,
      );
      const aliases = screen.getByTestId("alias-choice");
      const triggers = screen.getByTestId("trigger-choice");
      expect(
        within(aliases).getByRole("radio", { name: "Default" }),
      ).toBeChecked();
      expect(
        within(triggers).getByRole("radio", { name: "Override" }),
      ).toBeChecked();
      await user.click(
        within(aliases).getByRole("radio", { name: "Override" }),
      );
      expect(
        within(aliases).getByRole("radio", { name: "Override" }),
      ).toBeChecked();
      expect(
        within(triggers).getByRole("radio", { name: "Override" }),
      ).toBeChecked();
      expect(onChange.mock.lastCall?.[0].formData).toEqual({
        aliases: true,
        triggers: true,
      });
    });
  });
}
