import { render, screen, userEvent, within } from "@evg-ui/lib/test_utils";
import { SpruceForm } from "components/SpruceForm";

const schema = {
  type: "object" as const,
  properties: {
    items: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          name: { type: "string" as const, title: "Name" },
        },
      },
    },
  },
};

const formData = { items: [{ name: "first" }, { name: "second" }] };

const lastFormData = (onChange: ReturnType<typeof vi.fn>) =>
  onChange.mock.calls[onChange.mock.calls.length - 1][0].formData;

describe("arrayFieldTemplates", () => {
  describe("expandable card", () => {
    const uiSchema = {
      items: {
        "ui:useExpandableCard": true,
        items: { "ui:title": "Item" },
      },
    };

    it("renders an expanded card per item that collapses when its title is clicked", async () => {
      const user = userEvent.setup();
      render(
        <SpruceForm
          formData={formData}
          onChange={vi.fn()}
          schema={schema}
          uiSchema={uiSchema}
        />,
      );
      const cards = screen.getAllByTestId("expandable-card");
      expect(cards).toHaveLength(2);
      const trigger = within(cards[0]).getByRole("button", { name: "Item" });
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      await user.click(within(cards[0]).getByTestId("expandable-card-title"));
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("starts collapsed when the form is disabled", () => {
      render(
        <SpruceForm
          disabled
          formData={formData}
          onChange={vi.fn()}
          schema={schema}
          uiSchema={uiSchema}
        />,
      );
      const [card] = screen.getAllByTestId("expandable-card");
      expect(
        within(card).getByRole("button", { name: "Item" }),
      ).toHaveAttribute("aria-expanded", "false");
    });

    it("removes an item with a delete button that sits outside the card toggle", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <SpruceForm
          formData={formData}
          onChange={onChange}
          schema={schema}
          uiSchema={uiSchema}
        />,
      );
      const [card] = screen.getAllByTestId("expandable-card");
      const trigger = within(card).getByRole("button", { name: "Item" });
      const deleteButton = within(card).getByRole("button", {
        name: "Delete Item",
      });
      expect(
        within(trigger).queryByTestId("delete-item-button"),
      ).not.toBeInTheDocument();
      await user.click(deleteButton);
      expect(lastFormData(onChange)).toStrictEqual({
        items: [{ name: "second" }],
      });
    });

    it("names the toggle when the item has no title", () => {
      render(
        <SpruceForm
          formData={formData}
          onChange={vi.fn()}
          schema={schema}
          uiSchema={{ items: { "ui:useExpandableCard": true } }}
        />,
      );
      expect(screen.getAllByRole("button", { name: "Item" })).toHaveLength(2);
      expect(
        screen.getAllByRole("button", { name: "Delete item" }),
      ).toHaveLength(2);
    });
  });

  describe("array item row", () => {
    it("reorders and removes items", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <SpruceForm
          formData={formData}
          onChange={onChange}
          schema={schema}
          uiSchema={{}}
        />,
      );
      await user.click(screen.getAllByTestId("array-down-button")[0]);
      expect(lastFormData(onChange)).toStrictEqual({
        items: [{ name: "second" }, { name: "first" }],
      });
      await user.click(screen.getAllByTestId("delete-item-button")[0]);
      expect(lastFormData(onChange)).toStrictEqual({
        items: [{ name: "first" }],
      });
    });

    it("disables the move and delete buttons when the form is disabled", () => {
      render(
        <SpruceForm
          disabled
          formData={formData}
          onChange={vi.fn()}
          schema={schema}
          uiSchema={{}}
        />,
      );
      expect(screen.getByTestId("array-down-button")).toBeDisabled();
      expect(screen.getByTestId("array-up-button")).toBeDisabled();
      screen
        .getAllByTestId("delete-item-button")
        .forEach((button) => expect(button).toBeDisabled());
    });

    it("includes the item title in the button labels", () => {
      render(
        <SpruceForm
          formData={formData}
          onChange={vi.fn()}
          schema={schema}
          uiSchema={{ items: { items: { "ui:title": "Expansion" } } }}
        />,
      );
      expect(
        screen.getAllByRole("button", { name: "Delete Expansion" }),
      ).toHaveLength(2);
      expect(
        screen.getByRole("button", { name: "Move Expansion down" }),
      ).toBeInTheDocument();
    });
  });
});
