import { useState } from "react";
import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { SpruceForm } from "components/SpruceForm";
import { SpruceFormProps } from "components/SpruceForm/types";
import widgets from ".";

const schema: SpruceFormProps["schema"] = {
  type: "object",
  properties: {
    scopes: { type: "array", title: "Scopes", items: { type: "string" } },
  },
};

const ChipInputForm = ({
  disabled = false,
  hiddenLabel = false,
  readonly = false,
}: {
  disabled?: boolean;
  hiddenLabel?: boolean;
  readonly?: boolean;
}) => {
  const [formData, setFormData] = useState({ scopes: ["openid"] });
  return (
    <SpruceForm
      formData={formData}
      onChange={({ formData: next }) => setFormData(next)}
      schema={schema}
      uiSchema={{
        scopes: {
          "ui:widget": widgets.ChipInputWidget,
          "ui:disabled": disabled,
          "ui:readonly": readonly,
          "ui:label": !hiddenLabel,
          "ui:options": {
            "data-testid": "scopes-input",
            description: "Scopes requested from Okta",
            elementWrapperClassName: "custom-wrapper",
          },
        },
      }}
    />
  );
};

describe("ChipInput", () => {
  it("adds with Enter and the button, clears the draft, and retains focus", async () => {
    const user = userEvent.setup();
    render(<ChipInputForm />);
    const input = screen.getByRole("textbox", { name: "Scopes" });
    await user.type(input, "profile{Enter}");
    expect(screen.getByText("profile")).toBeVisible();
    expect(input).toHaveValue("");
    await user.type(input, "email");
    await user.click(screen.getByRole("button", { name: "Add Scopes" }));
    expect(screen.getByText("email")).toBeVisible();
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.getAllByTestId("filter-chip")).toHaveLength(3);
  });

  it("preserves whitespace and duplicate input semantics", async () => {
    const user = userEvent.setup();
    render(<ChipInputForm />);
    const input = screen.getByRole("textbox", { name: "Scopes" });
    const add = screen.getByRole("button", { name: "Add Scopes" });
    expect(add).toBeDisabled();
    await user.type(input, "   ");
    expect(add).toBeDisabled();
    await user.type(input, "{Enter}");
    expect(screen.getAllByTestId("filter-chip")).toHaveLength(2);
    await user.type(input, "openid{Enter}");
    expect(screen.getAllByTestId("filter-chip")).toHaveLength(3);
  });

  it("removes individual values and clears the list", async () => {
    const user = userEvent.setup();
    render(<ChipInputForm />);
    await user.type(screen.getByRole("textbox"), "profile{Enter}");
    await user.click(screen.getByRole("button", { name: "Deselect openid" }));
    expect(screen.queryByText("openid")).not.toBeInTheDocument();
    expect(screen.getByText("profile")).toBeVisible();
    await user.click(screen.getByRole("button", { name: /clear all/i }));
    expect(screen.queryByTestId("filter-chip")).not.toBeInTheDocument();
  });

  it.each(["disabled", "readonly"] as const)(
    "prevents adding when %s",
    async (state) => {
      const user = userEvent.setup();
      render(
        <ChipInputForm
          disabled={state === "disabled"}
          readonly={state === "readonly"}
        />,
      );
      const input = screen.getByRole("textbox", { name: "Scopes" });
      expect(input).toBeDisabled();
      expect(screen.getByRole("button", { name: "Add Scopes" })).toBeDisabled();
      await user.type(input, "profile{Enter}");
      expect(screen.getAllByTestId("filter-chip")).toHaveLength(1);
    },
  );

  it("keeps an accessible name when the visible label is hidden", () => {
    render(<ChipInputForm hiddenLabel />);
    const input = screen.getByRole("textbox", { name: "Scopes" });
    expect(input).toHaveAccessibleDescription("Scopes requested from Okta");
    expect(screen.queryByText("Scopes")).not.toBeInTheDocument();
    expect(screen.getByTestId("scopes-input")).toContainElement(input);
    expect(input.closest(".custom-wrapper")).toBeInTheDocument();
  });
});
