import {
  MockedProvider,
  render,
  screen,
  userEvent,
} from "@evg-ui/lib/test_utils";
import { getUserSettingsMock } from "gql/mocks/getSpruceConfig";
import { getFormSchema as getPeriodicBuildsForm } from "pages/projectAndRepoSettings/shared/tabs/PeriodicBuildsTab/getFormSchema";
import { IntervalSpecifier } from "pages/projectAndRepoSettings/shared/tabs/PeriodicBuildsTab/types";
import { ProjectType } from "pages/projectAndRepoSettings/shared/tabs/utils";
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

it.each([
  { type: "boolean" as const, values: [false, true] },
  { type: "number" as const, values: [1, 2] },
])("preserves $type enum values on selection", async ({ type, values }) => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ exactMatch: values[0] }}
      onChange={onChange}
      schema={{
        type: "object",
        properties: {
          exactMatch: {
            type,
            title: "Match type",
            oneOf: values.map((value, index) => ({
              const: value,
              title: index === 0 ? "Inverse match" : "Exact match",
            })),
          },
        },
      }}
      uiSchema={{
        exactMatch: {
          "ui:widget": "SegmentedControlWidget",
          "ui:sizeVariant": "xsmall",
        },
      }}
    />,
  );
  const inverse = screen.getByRole("radio", { name: "Inverse match" });
  expect(inverse).toHaveAttribute("aria-checked", "true");
  expect(inverse).toHaveAttribute("data-size", "small");
  await user.click(screen.getByRole("radio", { name: "Exact match" }));
  expect(onChange.mock.lastCall?.[0].formData.exactMatch).toBe(values[1]);
});

it("leaves invalid saved values unselected until a segment is pressed", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <SpruceForm
      formData={{ schedule: "obsolete" }}
      onChange={onChange}
      schema={schema}
      uiSchema={{ schedule: { "ui:widget": "SegmentedControlWidget" } }}
    />,
  );

  const daily = screen.getByRole("radio", { name: "daily" });
  expect(daily).toHaveAttribute("aria-checked", "false");
  expect(screen.getByRole("radio", { name: "weekly" })).toHaveAttribute(
    "aria-checked",
    "false",
  );
  await user.click(daily);
  expect(onChange.mock.lastCall?.[0].formData).toEqual({ schedule: "daily" });
});

it("reveals the Cron Expression field when a keyboard user selects Cron", async () => {
  const user = userEvent.setup();
  render(
    <MockedProvider mocks={[getUserSettingsMock]}>
      <SpruceForm
        {...getPeriodicBuildsForm(ProjectType.Project, "UTC")}
        formData={{
          periodicBuildsOverride: true,
          periodicBuilds: [
            {
              interval: {
                specifier: IntervalSpecifier.Hours,
                intervalHours: 24,
              },
            },
          ],
        }}
      />
    </MockedProvider>,
  );

  const hours = screen.getByRole("radio", { name: "Hours" });
  const cron = screen.getByRole("radio", { name: "Cron" });
  await user.click(hours);
  await user.keyboard("{ArrowRight}");

  expect(cron).toHaveFocus();
  expect(hours).toBeChecked();
  expect(screen.getByTestId("interval-input")).toBeVisible();
  expect(
    screen.queryByRole("textbox", { name: "Cron Expression" }),
  ).not.toBeInTheDocument();

  await user.keyboard(" ");

  expect(cron).toBeChecked();
  expect(
    screen.getByRole("textbox", { name: "Cron Expression" }),
  ).toBeVisible();
  expect(screen.queryByTestId("interval-input")).not.toBeInTheDocument();
});
