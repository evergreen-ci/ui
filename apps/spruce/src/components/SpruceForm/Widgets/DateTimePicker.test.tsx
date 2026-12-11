import { useState } from "react";
import { ErrorSchemaBuilder } from "@rjsf/utils";
import {
  render,
  screen,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { useUserTimeZone } from "hooks/useUserTimeZone";
import { SpruceForm } from "..";
import { SpruceFormProps } from "../types";
import widgets from ".";

vi.mock("hooks/useUserTimeZone");

const schema: SpruceFormProps<{ scheduled: string }>["schema"] = {
  type: "object",
  properties: { scheduled: { type: "string", title: "Scheduled" } },
};

const Form: React.FC<{
  bounded?: boolean;
  initial?: string;
  disabled?: boolean;
  errors?: string[];
  readonly?: boolean;
  timeOnly?: boolean;
}> = ({
  bounded,
  disabled,
  errors,
  initial = "2025-09-16T15:19:27.000Z",
  readonly,
  timeOnly,
}) => {
  const [formData, setFormData] = useState({ scheduled: initial });
  return (
    <>
      <SpruceForm
        disabled={disabled}
        extraErrors={
          new ErrorSchemaBuilder().setErrors(errors ?? [], "scheduled")
            .ErrorSchema
        }
        formData={formData}
        onChange={({ formData: next }) => setFormData(next)}
        readonly={readonly}
        schema={schema}
        uiSchema={{
          scheduled: {
            "ui:widget": timeOnly ? widgets.TimeWidget : widgets.DateTimeWidget,
            "ui:description": "Choose when to run.",
            ...(bounded && {
              "ui:disableBefore": new Date("2025-09-16T00:00:00Z"),
            }),
          },
        }}
      />
      <output data-testid="serialized">{formData.scheduled}</output>
      <button
        onClick={() => setFormData({ scheduled: "2026-12-18T15:30:00Z" })}
        type="button"
      >
        Reset schedule
      </button>
    </>
  );
};

describe("date and time widgets", () => {
  it("starts calendar weeks on Monday", async () => {
    const user = userEvent.setup();
    render(<Form />);
    await user.click(screen.getByRole("button", { name: /calendar/i }));
    const firstCell = screen.getAllByRole("gridcell")[0];
    expect(
      within(firstCell).getByRole("button", {
        name: "Monday, September 1, 2025",
      }),
    ).toBeInTheDocument();
  });

  beforeEach(() => {
    vi.mocked(useUserTimeZone).mockReturnValue("America/New_York");
  });

  it("retains a cleared date draft while retyping", async () => {
    const user = userEvent.setup();
    render(<Form />);
    const month = screen.getByRole("spinbutton", { name: /month/i });
    const day = screen.getByRole("spinbutton", { name: /day/i });
    const year = screen.getByRole("spinbutton", { name: /year/i });
    await user.click(month);
    await user.keyboard(
      "{Backspace}".repeat((month.getAttribute("aria-valuenow") ?? "").length),
    );
    expect(month).not.toHaveAttribute("aria-valuenow");
    await user.click(day);
    await user.keyboard(
      "{Backspace}".repeat((day.getAttribute("aria-valuenow") ?? "").length),
    );
    expect(day).not.toHaveAttribute("aria-valuenow");
    await user.click(year);
    await user.keyboard(
      "{Backspace}".repeat((year.getAttribute("aria-valuenow") ?? "").length),
    );
    expect(year).not.toHaveAttribute("aria-valuenow");
    await user.click(month);
    await user.keyboard("02");
    await user.click(day);
    await user.keyboard("01");
    await user.click(year);
    await user.keyboard("2020{Tab}");
    expect(year).toHaveAttribute("aria-valuenow", "2020");
    expect(month).toHaveAttribute("aria-valuenow", "2");
    expect(day).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByTestId("serialized")).toHaveTextContent(
      new Date("2020-02-01T16:19:00Z").toString(),
    );
  });

  it("follows an external date and time reset", async () => {
    const user = userEvent.setup();
    render(<Form />);
    await user.click(screen.getByRole("button", { name: "Reset schedule" }));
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
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveAttribute(
      "aria-valuenow",
      "10",
    );
    expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveAttribute(
      "aria-valuenow",
      "30",
    );
  });

  it.each([false, true])(
    "filters invisible errors and deduplicates visible errors (timeOnly=%s)",
    (timeOnly) => {
      const { rerender } = render(
        <Form errors={["invisible"]} timeOnly={timeOnly} />,
      );
      expect(screen.queryByText("invisible")).not.toBeInTheDocument();
      rerender(
        <Form
          errors={["invisible", "Choose a valid time", "Choose a valid time"]}
          timeOnly={timeOnly}
        />,
      );
      expect(screen.queryByText("invisible")).not.toBeInTheDocument();
      expect(screen.getAllByText("Choose a valid time")).toHaveLength(1);
    },
  );

  it("renders the user's wall time and edits the date without changing hour or minute", async () => {
    const user = userEvent.setup();
    render(<Form />);
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveAttribute(
      "aria-valuenow",
      "11",
    );
    const day = screen.getByRole("spinbutton", { name: /day/i });
    await user.click(day);
    await user.keyboard("{Control>}a{/Control}19{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        new Date("2025-09-19T15:19:00Z").toString(),
      ),
    );
    expect(day).toHaveAttribute("aria-valuenow", "19");
    expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveAttribute(
      "aria-valuenow",
      "19",
    );
  });

  it("edits the minute while preserving the instant's date and seconds", async () => {
    const user = userEvent.setup();
    render(<Form />);
    await user.click(screen.getByRole("spinbutton", { name: /minute/i }));
    await user.keyboard("{Control>}a{/Control}56{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        new Date("2025-09-16T15:56:27Z").toString(),
      ),
    );
  });

  it("allows a typed date before the calendar bound to reach form validation", async () => {
    const user = userEvent.setup();
    render(<Form bounded />);
    const month = screen.getByRole("spinbutton", { name: /month/i });
    await user.click(month);
    await user.keyboard("{Control>}a{/Control}01{Tab}");
    expect(month).toHaveAttribute("aria-valuenow", "1");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        new Date("2025-01-16T16:19:00Z").toString(),
      ),
    );
    expect(
      screen.getByText("Date must be after 2025-09-16"),
    ).toBeInTheDocument();
  });

  it("uses the correct offset when a date edit crosses daylight saving time", async () => {
    const user = userEvent.setup();
    render(<Form initial="2026-03-07T16:19:00Z" />);
    await user.click(screen.getByRole("spinbutton", { name: /day/i }));
    await user.keyboard("{Control>}a{/Control}09{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        new Date("2026-03-09T15:19:00Z").toString(),
      ),
    );
  });

  it.each([{ disabled: true }, { readonly: true }])(
    "prevents date and time edits when %s",
    (props) => {
      render(<Form {...props} />);
      for (const segment of screen.getAllByRole("spinbutton")) {
        expect(segment).toHaveAttribute("aria-disabled", "true");
      }
    },
  );

  it("preserves the epoch default for an empty time", () => {
    render(<Form initial="" timeOnly />);
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveAttribute(
      "aria-valuenow",
      String(new Date(0).getHours()),
    );
    expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  });

  it("edits a standalone time without changing its date or seconds", async () => {
    const user = userEvent.setup();
    render(<Form timeOnly />);
    const expected = new Date("2025-09-16T15:19:27Z");
    expected.setMinutes(45);
    await user.click(screen.getByRole("spinbutton", { name: /minute/i }));
    await user.keyboard("{Control>}a{/Control}45{Tab}");
    await waitFor(() =>
      expect(screen.getByTestId("serialized")).toHaveTextContent(
        expected.toString(),
      ),
    );
  });
});
