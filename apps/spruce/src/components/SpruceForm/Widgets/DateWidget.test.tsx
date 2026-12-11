import { useState } from "react";
import { ErrorSchemaBuilder } from "@rjsf/utils";
import {
  render,
  screen,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { SpruceForm } from "..";
import { SpruceFormProps } from "../types";
import widgets from ".";

const schema: SpruceFormProps<{ date?: string }>["schema"] = {
  type: "object",
  properties: { date: { type: "string", title: "Scheduled Date" } },
};

const Form: React.FC<{
  initial?: string;
  disabled?: boolean;
  readonly?: boolean;
  bounded?: boolean;
  errors?: string[];
}> = ({ bounded, disabled, errors, initial, readonly }) => {
  const [formData, setFormData] = useState<{ date?: string }>({
    date: initial,
  });
  return (
    <>
      <SpruceForm
        disabled={disabled}
        extraErrors={
          new ErrorSchemaBuilder().setErrors(errors ?? [], "date").ErrorSchema
        }
        formData={formData}
        onChange={({ formData: next }) => setFormData(next)}
        readonly={readonly}
        schema={schema}
        uiSchema={{
          date: {
            "ui:widget": widgets.DateWidget,
            "ui:description": "Choose a date.",
            ...(bounded && {
              "ui:disableBefore": new Date("2026-12-10T00:00:00Z"),
              "ui:disableAfter": new Date("2026-12-20T00:00:00Z"),
            }),
          },
        }}
      />
      <output data-testid="serialized">{formData.date}</output>
      <button
        onClick={() => setFormData({ date: "Fri, 18 Dec 2026 00:00:00 GMT" })}
        type="button"
      >
        Reset date
      </button>
    </>
  );
};

describe("DateWidget", () => {
  it("starts calendar weeks on Monday", async () => {
    const user = userEvent.setup();
    render(<Form initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    await user.click(screen.getByRole("button", { name: /calendar/i }));
    const firstCell = screen.getAllByRole("gridcell")[0];
    expect(
      within(firstCell).getByRole("button", {
        name: "Monday, November 30, 2026",
      }),
    ).toBeInTheDocument();
  });

  it("retains partial input after clearing and responds to an external reset", async () => {
    const user = userEvent.setup();
    render(<Form initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    await user.click(screen.getByRole("spinbutton", { name: /month/i }));
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.click(screen.getByRole("spinbutton", { name: /day/i }));
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.click(screen.getByRole("spinbutton", { name: /year/i }));
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await user.click(screen.getByRole("spinbutton", { name: /month/i }));
    await user.keyboard("02");
    await user.click(screen.getByRole("spinbutton", { name: /day/i }));
    await user.keyboard("01");
    await user.click(screen.getByRole("spinbutton", { name: /year/i }));
    await user.keyboard("2020{Tab}");
    expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        "Sat, 01 Feb 2020 00:00:00 GMT",
      ),
    );
    await user.click(screen.getByRole("button", { name: "Reset date" }));
    await waitFor(() =>
      expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveAttribute(
        "aria-valuenow",
        "2026",
      ),
    );
    expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveAttribute(
      "aria-valuenow",
      "12",
    );
    expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveAttribute(
      "aria-valuenow",
      "18",
    );
  });
  it("filters invisible errors and deduplicates visible errors", () => {
    const { rerender } = render(<Form errors={["invisible"]} />);
    expect(screen.queryByText("invisible")).not.toBeInTheDocument();
    rerender(
      <Form
        errors={["invisible", "Choose a valid date", "Choose a valid date"]}
      />,
    );
    expect(screen.queryByText("invisible")).not.toBeInTheDocument();
    expect(screen.getAllByText("Choose a valid date")).toHaveLength(1);
    expect(screen.getByText("Choose a date.")).toBeVisible();
    expect(
      screen.getByRole("spinbutton", { name: /year/i }),
    ).toHaveAccessibleDescription(/Choose a date\./);
  });
  it("edits a controlled value and preserves UTC-string serialization", async () => {
    const user = userEvent.setup();
    render(<Form initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveAttribute(
      "aria-valuenow",
      "2026",
    );
    const day = screen.getByRole("spinbutton", { name: /day/i });
    await user.click(day);
    await user.keyboard("{Control>}a{/Control}19{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        "Sat, 19 Dec 2026 00:00:00 GMT",
      ),
    );
    expect(day).toHaveAttribute("aria-valuenow", "19");
  });

  it.each([undefined, "", "invalid date"])(
    "renders %s as an empty date",
    (initial) => {
      render(<Form initial={initial} />);
      expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveAttribute(
        "data-placeholder",
        "true",
      );
      expect(screen.getByText("Choose a date.")).toBeInTheDocument();
    },
  );

  it.each([{ disabled: true }, { readonly: true }])(
    "prevents edits when %s",
    (props) => {
      render(<Form {...props} initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
      expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
      expect(screen.getByRole("button", { name: /calendar/i })).toBeDisabled();
    },
  );

  it("passes date bounds to the calendar", async () => {
    const user = userEvent.setup();
    render(<Form bounded initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    await user.click(screen.getByRole("button", { name: /calendar/i }));
    expect(
      screen.getByRole("button", { name: /December 9, 2026/i }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("button", { name: /December 21, 2026/i }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("propagates typed dates below the bound for form validation", async () => {
    const user = userEvent.setup();
    render(<Form bounded initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    await user.click(screen.getByRole("spinbutton", { name: /day/i }));
    await user.keyboard("{Control>}a{/Control}09{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        "Wed, 09 Dec 2026 00:00:00 GMT",
      ),
    );
    expect(
      screen.getByText("Date must be after 2026-12-10"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Choose a date.")).toHaveLength(1);
    expect(screen.getByText("Choose a date.")).toBeVisible();
    for (const segment of screen.getAllByRole("spinbutton")) {
      expect(segment).toHaveAccessibleDescription(/Choose a date\./);
      expect(segment).toHaveAccessibleDescription(
        /Date must be after 2026-12-10/,
      );
    }
    await user.click(screen.getByRole("spinbutton", { name: /day/i }));
    await user.keyboard("{Control>}a{/Control}21{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        "Mon, 21 Dec 2026 00:00:00 GMT",
      ),
    );
    expect(
      screen.getByText("Date must be before 2026-12-20"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Choose a date.")).toHaveLength(1);
    for (const segment of screen.getAllByRole("spinbutton")) {
      expect(segment).toHaveAccessibleDescription(/Choose a date\./);
      expect(segment).toHaveAccessibleDescription(
        /Date must be before 2026-12-20/,
      );
    }
  });
});
