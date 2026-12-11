import { useState } from "react";
import { ErrorSchemaBuilder } from "@rjsf/utils";
import { render, screen, userEvent, waitFor } from "@evg-ui/lib/test_utils";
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
  initial?: string;
  disabled?: boolean;
  errors?: string[];
  readonly?: boolean;
  timeOnly?: boolean;
}> = ({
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
          },
        }}
      />
      <output data-testid="serialized">{formData.scheduled}</output>
    </>
  );
};

describe("date and time widgets", () => {
  beforeEach(() => {
    vi.mocked(useUserTimeZone).mockReturnValue("America/New_York");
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
