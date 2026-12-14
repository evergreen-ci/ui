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
  const [hasError, setHasError] = useState(false);
  const [formData, setFormData] = useState<{ date?: string }>({
    date: initial,
  });
  return (
    <>
      <SpruceForm
        disabled={disabled}
        extraErrors={
          errors
            ? new ErrorSchemaBuilder().setErrors(errors, "date").ErrorSchema
            : undefined
        }
        formData={formData}
        onChange={({ errors: nextErrors, formData: next }) => {
          setFormData(next);
          setHasError(nextErrors.length > 0);
        }}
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
      <button disabled={hasError} type="button">
        Save
      </button>
      <button
        onClick={() => setFormData({ date: "Fri, 18 Dec 2026 00:00:00 GMT" })}
        type="button"
      >
        Reset date
      </button>
    </>
  );
};

const clearSegment = async (
  user: ReturnType<typeof userEvent.setup>,
  name: "month" | "day" | "year",
) => {
  const segment = screen.getByRole("spinbutton", { name: new RegExp(name) });
  await user.click(segment);
  while (segment.hasAttribute("aria-valuenow")) {
    // eslint-disable-next-line no-await-in-loop
    await user.keyboard("{Backspace}");
  }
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
    await clearSegment(user, "month");
    await clearSegment(user, "day");
    await clearSegment(user, "year");
    for (const segment of screen.getAllByRole("spinbutton")) {
      expect(segment).not.toHaveAttribute("aria-valuenow");
    }
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toBeEmptyDOMElement(),
    );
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
  it("blocks saving an incomplete draft without publishing provisional years", async () => {
    const user = userEvent.setup();
    render(<Form initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    await clearSegment(user, "year");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled(),
    );
    await user.keyboard("2{Tab}");
    expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    expect(screen.getByTestId("serialized")).toHaveTextContent(
      "Fri, 18 Dec 2026 00:00:00 GMT",
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.click(screen.getByRole("spinbutton", { name: /year/i }));
    await user.keyboard("2026{Tab}");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeEnabled(),
    );
    expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveAttribute(
      "aria-valuenow",
      "2026",
    );
  });

  it("clears an optional date without leaving a draft error", async () => {
    const user = userEvent.setup();
    render(<Form initial="Fri, 18 Dec 2026 00:00:00 GMT" />);
    await clearSegment(user, "month");
    await clearSegment(user, "day");
    await clearSegment(user, "year");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toBeEmptyDOMElement(),
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });
  it("clears the draft error when the original date is reentered", async () => {
    const user = userEvent.setup();
    const initial = "Sat, 01 Feb 2020 00:00:00 GMT";
    render(<Form initial={initial} />);
    await clearSegment(user, "month");
    expect(await screen.findByText("Enter a complete date.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.keyboard("2{Tab}");
    expect(screen.getByTestId("serialized")).toHaveTextContent(initial);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeEnabled(),
    );
    expect(
      screen.queryByText("Enter a complete date."),
    ).not.toBeInTheDocument();
  });
  it("clears the draft error when an external value replaces an incomplete edit", async () => {
    const user = userEvent.setup();
    render(<Form initial="Sat, 01 Feb 2020 00:00:00 GMT" />);
    await clearSegment(user, "day");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled(),
    );
    await user.click(screen.getByRole("button", { name: "Reset date" }));
    await waitFor(() =>
      expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveAttribute(
        "aria-valuenow",
        "18",
      ),
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    await clearSegment(user, "month");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled(),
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
      screen.getByRole("button", { name: /December 10, 2026/i }),
    ).not.toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("button", { name: /December 20, 2026/i }),
    ).not.toHaveAttribute("aria-disabled", "true");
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
      screen.getByText("Date must be on or after 2026-12-10"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    expect(screen.getAllByText("Choose a date.")).toHaveLength(1);
    expect(screen.getByText("Choose a date.")).toBeVisible();
    for (const segment of screen.getAllByRole("spinbutton")) {
      expect(segment).toHaveAccessibleDescription(/Choose a date\./);
      expect(segment).toHaveAccessibleDescription(
        /Date must be on or after 2026-12-10/,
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
      screen.getByText("Date must be on or before 2026-12-20"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Choose a date.")).toHaveLength(1);
    for (const segment of screen.getAllByRole("spinbutton")) {
      expect(segment).toHaveAccessibleDescription(/Choose a date\./);
      expect(segment).toHaveAccessibleDescription(
        /Date must be on or before 2026-12-20/,
      );
    }
    await user.click(screen.getByRole("button", { name: "Reset date" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeEnabled(),
    );
    await waitFor(() =>
      expect(
        screen.queryByText("Date must be on or before 2026-12-20"),
      ).not.toBeInTheDocument(),
    );
  });
});
