import {
  MockedProvider,
  render,
  screen,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { getUserSettingsMock } from "gql/mocks/getSpruceConfig";
import widgets from "./Widgets";
import { SpruceForm, SpruceFormContainer } from ".";

const getTextarea = (testId = "text-area") =>
  within(screen.getByTestId(testId)).getByRole("textbox");

const getTextbox = (testId: string) =>
  within(screen.getByTestId(testId)).getByRole("textbox");

describe("spruce form", () => {
  it("respects ui:label false in custom widgets", () => {
    render(
      <SpruceForm
        schema={{
          type: "object",
          properties: {
            field: { type: "string", title: "Hidden field label" },
          },
        }}
        uiSchema={{
          field: { "ui:label": false },
        }}
      />,
    );

    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.queryByText("Hidden field label")).not.toBeInTheDocument();
  });

  it("shows an optional marker on array titles with ui:optional", () => {
    render(
      <SpruceForm
        schema={{
          type: "object",
          properties: {
            labels: {
              type: "array",
              title: "Required Labels",
              items: { type: "string" },
            },
          },
        }}
        uiSchema={{
          labels: { "ui:optional": true },
        }}
      />,
    );

    expect(screen.getByText("Required Labels")).toHaveTextContent(
      "Required Labels(optional)",
    );
  });

  it("should render as expected", () => {
    render(
      <SpruceFormContainer title="Just a test">
        <SpruceForm
          formData={basicForm.formData}
          onChange={vi.fn()}
          schema={basicForm.schema}
          uiSchema={basicForm.uiSchema}
        />
      </SpruceFormContainer>,
    );
    expect(
      screen.queryByText("Project Cloning Method"),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Legacy SSH")).toBeInTheDocument();
    expect(screen.queryByText("Username Label")).not.toBeInTheDocument();
    expect(screen.getByTestId("add-button")).toHaveTextContent("New User");
    expect(screen.getAllByRole("heading", { level: 3 })[1]).toHaveTextContent(
      "Manage Access",
    );
  });

  it("updating the form should trigger a callback and update the form state", async () => {
    let data = {};
    const onChange = vi.fn((x) => {
      const { formData } = x;
      data = formData;
    });

    const user = userEvent.setup();
    render(
      <SpruceFormContainer title="Just a test">
        <SpruceForm
          formData={basicForm.formData}
          onChange={onChange}
          schema={basicForm.schema}
          uiSchema={basicForm.uiSchema}
        />
      </SpruceFormContainer>,
    );
    await user.clear(getTextarea("valid-projects-input"));
    await user.type(getTextarea("valid-projects-input"), "new value");
    await user.click(screen.getByTestId("add-button"));
    expect(screen.queryAllByTestId("new-user-input")).toHaveLength(2);
    await user.type(
      within(screen.getAllByTestId("new-user-input")[0]).getByRole("textbox"),
      "new-user",
    );
    expect(onChange).toHaveBeenCalled();
    expect(getTextarea("valid-projects-input")).toHaveValue("new value");
    expect(data).toStrictEqual({
      ...basicForm.formData,
      access: null,
      validProjects: "new value",
      users: ["new-user", "initial-user"],
    });
  });

  it("restores defaults when returning to a oneOf option", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SpruceForm
        onChange={onChange}
        schema={{
          type: "object",
          properties: {
            age: { type: "integer", title: "Age" },
          },
          oneOf: [
            {
              title: "First method of identification",
              properties: {
                firstName: {
                  type: "string",
                  title: "First name",
                  default: "Chuck",
                },
                lastName: { type: "string", title: "Last name" },
              },
            },
            {
              title: "Second method of identification",
              properties: {
                idCode: { type: "string", title: "ID code" },
              },
            },
          ],
        }}
      />,
    );

    expect(screen.getByLabelText("First name")).toHaveValue("Chuck");
    await user.click(
      screen.getByRole("button", { name: "First method of identification" }),
    );
    await user.click(
      screen.getByRole("option", {
        name: "Second method of identification",
      }),
    );
    await user.type(screen.getByLabelText("Age"), "42");
    await user.click(
      screen.getByRole("button", { name: "Second method of identification" }),
    );
    await user.click(
      screen.getByRole("option", { name: "First method of identification" }),
    );

    expect(screen.getByLabelText("First name")).toHaveValue("Chuck");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        formData: expect.objectContaining({ age: 42, firstName: "Chuck" }),
      }),
      "root__oneof_select",
    );
  }, 15000);

  describe("form elements", () => {
    describe("text input", () => {
      describe("invisible errors", () => {
        it("should work with validate function", async () => {
          let formErrors = {};
          const onChange = vi.fn((x) => {
            const { errors } = x;
            formErrors = errors;
          });
          const validate = vi.fn((_formData, err) => err);

          const user = userEvent.setup();
          const { formData, schema, uiSchema } = textInput();
          render(
            <SpruceFormContainer title="Test for Text Input">
              <SpruceForm
                customValidate={validate}
                formData={formData}
                onChange={onChange}
                schema={schema}
                uiSchema={uiSchema}
              />
            </SpruceFormContainer>,
          );
          await user.type(getTextbox("text-input"), "new value");
          await user.clear(getTextbox("text-input"));
          expect(getTextbox("text-input")).toHaveValue("");

          // Invisible errors should be in the form error state but not visible on the page.
          expect(formErrors).toEqual([
            expect.objectContaining({
              message: "invisible",
              property: ".textInput",
            }),
          ]);
          expect(screen.queryByText("invisible")).toBeNull();
        });
      });

      describe("emptyValue", () => {
        it("defaults to '' when not specified", async () => {
          let data = {};
          const onChange = vi.fn((x) => {
            const { formData } = x;
            data = formData;
          });

          const user = userEvent.setup();
          const { formData, schema, uiSchema } = textInput();
          render(
            <SpruceFormContainer title="Test for Text Input">
              <SpruceForm
                formData={formData}
                onChange={onChange}
                schema={schema}
                uiSchema={uiSchema}
              />
            </SpruceFormContainer>,
          );
          await user.type(getTextbox("text-input"), "new value");
          await user.clear(getTextbox("text-input"));
          expect(getTextbox("text-input")).toHaveValue("");
          expect(data).toStrictEqual({
            textInput: "",
          });
        });

        it("uses provided value when specified", async () => {
          let data = {};
          const onChange = vi.fn((x) => {
            const { formData } = x;
            data = formData;
          });

          const user = userEvent.setup();
          const { formData, schema, uiSchema } = textInput("myEmptyValue");
          render(
            <SpruceFormContainer title="Test for Text Input">
              <SpruceForm
                formData={formData}
                onChange={onChange}
                schema={schema}
                uiSchema={uiSchema}
              />
            </SpruceFormContainer>,
          );
          await user.type(getTextbox("text-input"), "new value");
          await user.clear(getTextbox("text-input"));
          expect(getTextbox("text-input")).toHaveValue("myEmptyValue");
          expect(data).toStrictEqual({
            textInput: "myEmptyValue",
          });
        });
      });
    });

    describe("text area", () => {
      describe("invisible errors", () => {
        it("should work with validate function", async () => {
          let formErrors = {};
          const onChange = vi.fn((x) => {
            const { errors } = x;
            formErrors = errors;
          });
          const validate = vi.fn((_formData, err) => err);

          const user = userEvent.setup();
          const { formData, schema, uiSchema } = textArea();
          render(
            <SpruceFormContainer title="Test for Text Area">
              <SpruceForm
                customValidate={validate}
                formData={formData}
                onChange={onChange}
                schema={schema}
                uiSchema={uiSchema}
              />
            </SpruceFormContainer>,
          );
          await user.type(getTextarea(), "new value");
          await user.clear(getTextarea());
          expect(getTextarea()).toHaveValue("");

          // Invisible errors should be in the form error state but not visible on the page.
          expect(formErrors).toEqual([
            expect.objectContaining({
              message: "invisible",
              property: ".textArea",
            }),
          ]);
          expect(screen.queryByText("invisible")).toBeNull();
        });
      });

      describe("emptyValue", () => {
        it("defaults to '' when not specified", async () => {
          let data = {};
          const onChange = vi.fn((x) => {
            const { formData } = x;
            data = formData;
          });

          const user = userEvent.setup();
          const { formData, schema, uiSchema } = textArea();
          render(
            <SpruceFormContainer title="Test for Text Area">
              <SpruceForm
                formData={formData}
                onChange={onChange}
                schema={schema}
                uiSchema={uiSchema}
              />
            </SpruceFormContainer>,
          );
          await user.type(getTextarea(), "new value");
          await user.clear(getTextarea());
          expect(getTextarea()).toHaveValue("");
          expect(data).toStrictEqual({
            textArea: "",
          });
        });

        it("uses provided value when specified", async () => {
          let data = {};
          const onChange = vi.fn((x) => {
            const { formData } = x;
            data = formData;
          });

          const user = userEvent.setup();
          const { formData, schema, uiSchema } = textArea("myEmptyValue");
          render(
            <SpruceFormContainer title="Test for Text Area">
              <SpruceForm
                formData={formData}
                onChange={onChange}
                schema={schema}
                uiSchema={uiSchema}
              />
            </SpruceFormContainer>,
          );
          await user.type(getTextarea(), "new value");
          await user.clear(getTextarea());
          expect(getTextarea()).toHaveValue("myEmptyValue");
          expect(data).toStrictEqual({
            textArea: "myEmptyValue",
          });
        });
      });
    });

    describe("checkbox", () => {
      it("renders an error banner when validation fails", async () => {
        const validate = vi.fn((_formData, err) => {
          err.enabled.addError("Some error");
          return err;
        });

        const user = userEvent.setup();
        const { formData, schema, uiSchema } = checkbox;
        render(
          <SpruceForm
            customValidate={validate}
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        await user.click(screen.getByText("Enabled"));
        expect(screen.getByTestId("error-banner")).toHaveTextContent(
          "Some error",
        );
      });

      it("does not render an error banner when there are no errors", () => {
        const { formData, schema, uiSchema } = checkbox;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        expect(screen.queryByTestId("error-banner")).not.toBeInTheDocument();
      });
    });

    describe("select", () => {
      it("renders with the specified default selected", () => {
        const { formData, schema, uiSchema } = select;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        expect(screen.getByText("Vanilla")).toBeInTheDocument();
        expect(screen.queryByText("Chocolate")).not.toBeInTheDocument();
        expect(screen.queryByText("Strawberry")).not.toBeInTheDocument();
      });

      it("shows three options on click", async () => {
        const user = userEvent.setup();
        const { formData, schema, uiSchema } = select;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        await user.click(screen.getByRole("button"));
        expect(screen.queryAllByText("Vanilla")).toHaveLength(2);
        expect(screen.getByText("Chocolate")).toBeInTheDocument();
        expect(screen.getByText("Strawberry")).toBeInTheDocument();
      });

      it.each([true, false])(
        "closes the menu and displays the new selected option on click (liveValidate=%s)",
        async (liveValidate) => {
          const user = userEvent.setup();
          const { formData, schema, uiSchema } = select;
          render(
            <SpruceForm
              formData={formData}
              liveValidate={liveValidate}
              onChange={vi.fn()}
              schema={schema}
              uiSchema={uiSchema}
            />,
          );
          await user.click(screen.getByRole("button"));
          await user.click(screen.getByRole("option", { name: "Chocolate" }));
          await waitFor(() => {
            expect(screen.queryByText("Vanilla")).not.toBeInTheDocument();
          });
          expect(screen.getByText("Chocolate")).toBeInTheDocument();
          expect(screen.queryByText("Strawberry")).not.toBeInTheDocument();
        },
      );

      it("disables options included in enumDisabled", async () => {
        const user = userEvent.setup();
        const { formData, schema, uiSchema } = select;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        await user.click(screen.getByRole("button"));

        // LeafyGreen doesn't label disabled options as such, so instead of checking for a property
        // ensure that the disabled element is not clickable.
        expect(
          screen.getByRole("option", {
            name: "Strawberry",
          }),
        ).toHaveStyle("cursor: not-allowed");
      });
    });

    describe("radio group", () => {
      it("renders 3 inputs with the specified default selected", () => {
        const { formData, schema, uiSchema } = radioGroup;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        expect(screen.getAllByRole("radio")).toHaveLength(3);
        expect(screen.getByLabelText("New York")).toBeChecked();
      });

      it("disables options in enumDisabled", () => {
        const { formData, schema, uiSchema } = radioGroup;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        expect(screen.getByLabelText("Connecticut")).toHaveAttribute(
          "aria-disabled",
          "true",
        );
      });

      it("shows option descriptions", () => {
        const { formData, schema, uiSchema } = radioGroup;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        expect(screen.getByText("The Garden State")).toBeVisible();
      });
    });

    describe("segmented control", () => {
      it("renders with the specified default selected", () => {
        const { formData, schema, uiSchema } = segmentedControl;
        render(
          <SpruceForm
            formData={formData}
            onChange={vi.fn()}
            schema={schema}
            uiSchema={uiSchema}
          />,
        );
        expect(screen.getByRole("tab", { name: "Small" })).toHaveAttribute(
          "aria-selected",
          "true",
        );
      });

      it.each([true, false])(
        "calls onChange when clicking a different option (liveValidate=%s)",
        async (liveValidate) => {
          const user = userEvent.setup();
          let data = {};
          const onChange = vi.fn((x) => {
            data = x.formData;
          });
          const { formData, schema, uiSchema } = segmentedControl;
          render(
            <SpruceForm
              formData={formData}
              liveValidate={liveValidate}
              onChange={onChange}
              schema={schema}
              uiSchema={uiSchema}
            />,
          );
          await user.click(screen.getByRole("tab", { name: "Medium" }));
          expect(onChange).toHaveBeenCalled();
          expect(data).toStrictEqual({ size: "medium" });
        },
      );
    });

    describe("datetime picker", () => {
      beforeEach(() => {
        Element.prototype.scrollIntoView = () => {};
      });

      it("renders the default time correctly", async () => {
        const { schema, uiSchema } = dateTimePicker;
        const onChangeMock = vi.fn();
        render(
          <MockedProvider mocks={[getUserSettingsMock]}>
            <SpruceForm
              onChange={onChangeMock}
              schema={schema}
              uiSchema={uiSchema}
            />
          </MockedProvider>,
        );

        expect(screen.getByLabelText("year")).toHaveValue("2025");
        expect(screen.getByLabelText("month")).toHaveValue("09");
        expect(screen.getByLabelText("day")).toHaveValue("16");
        // Wait for the useUserSettings hook to move to success state and timezone conversion to apply
        await waitFor(() => {
          expect(screen.getByTestId("hour-input")).toHaveValue("11");
        });
        expect(screen.getByTestId("minute-input")).toHaveValue("19");
      });

      it("correctly sets the date, preserving time", async () => {
        const user = userEvent.setup();
        const { schema, uiSchema } = dateTimePicker;
        const onChangeMock = vi.fn();
        render(
          <MockedProvider mocks={[getUserSettingsMock]}>
            <SpruceForm
              onChange={onChangeMock}
              schema={schema}
              uiSchema={uiSchema}
            />
          </MockedProvider>,
        );

        // Wait for the useUserSettings hook to move to success state and timezone conversion to apply
        await waitFor(() => {
          expect(screen.getByTestId("hour-input")).toHaveValue("11");
        });

        await user.clear(screen.getByLabelText("day"));
        await user.type(screen.getByLabelText("day"), "19");
        expect(onChangeMock).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({
            formData: {
              dateTime:
                "Fri Sep 19 2025 15:19:00 GMT+0000 (Coordinated Universal Time)",
            },
          }),
          "root_dateTime",
        );
      });

      it("correctly sets the time, preserving date", async () => {
        const user = userEvent.setup();
        const { schema, uiSchema } = dateTimePicker;
        const onChangeMock = vi.fn();
        render(
          <MockedProvider mocks={[getUserSettingsMock]}>
            <SpruceForm
              onChange={onChangeMock}
              schema={schema}
              uiSchema={uiSchema}
            />
          </MockedProvider>,
        );

        // Wait for the useUserSettings hook to move to success state and timezone conversion to apply
        await waitFor(() => {
          expect(screen.getByTestId("hour-input")).toHaveValue("11");
        });

        await user.click(screen.getByRole("button", { name: "Clock Icon" }));
        await waitFor(() => {
          expect(screen.getByTestId("time-picker-options")).toBeVisible();
        });
        await user.click(
          within(screen.getByTestId("minute-options")).getByText("56"),
        );

        expect(screen.getByTestId("minute-input")).toHaveValue("56");
        expect(onChangeMock).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({
            formData: {
              dateTime:
                "Tue Sep 16 2025 15:56:00 GMT+0000 (Coordinated Universal Time)",
            },
          }),
          "root_dateTime",
        );
      });
    });
  });
});

const basicForm = {
  formData: {
    cloneMethod: "legacy-ssh",
    validProjects: "spruce",
    users: ["initial-user"],
  },
  schema: {
    type: "object" as const,
    properties: {
      cloneMethod: {
        type: "string" as const,
        title: "Project Cloning Method",
        enum: ["legacy-ssh", "oath-token"],
      },
      validProjects: {
        type: "string" as const,
        title: "Valid Projects",
        placeholder: "Sample input",
      },
      access: {
        type: "null" as const,
        title: "Manage Access",
      },
      users: {
        type: "array" as const,
        title: "Users",
        items: {
          type: "string" as const,
        },
      },
    },
  },
  uiSchema: {
    cloneMethod: {
      "ui:enumNames": ["Legacy SSH", "Oath Token"],
      "ui:options": {
        label: false,
      },
    },
    validProjects: {
      "ui:widget": "textarea",
      "ui:options": {
        "data-testid": "valid-projects-input",
        label: false,
      },
    },
    access: {
      "ui:rootFieldId": "access",
      "ui:sectionTitle": true,
    },
    users: {
      "ui:addButtonText": "New User",
      items: {
        "ui:ariaLabelledBy": "root_access",
        "ui:data-testid": "new-user-input",
      },
    },
  },
};

const textInput = (emptyValue?: string) => ({
  formData: {},
  schema: {
    type: "object" as const,
    properties: {
      textInput: {
        type: "string" as const,
        title: "Text Input",
        default: "",
        minLength: 1,
      },
    },
  },
  uiSchema: {
    textInput: {
      "ui:data-testid": "text-input",
      ...(emptyValue && { "ui:emptyValue": emptyValue }),
    },
  },
});

const textArea = (emptyValue?: string) => ({
  formData: {},
  schema: {
    type: "object" as const,
    properties: {
      textArea: {
        type: "string" as const,
        title: "Text Area",
        default: "",
        minLength: 1,
      },
    },
  },
  uiSchema: {
    textArea: {
      "ui:widget": "textarea",
      "ui:data-testid": "text-area",
      ...(emptyValue && { "ui:emptyValue": emptyValue }),
    },
  },
});

const checkbox = {
  formData: { enabled: false },
  schema: {
    type: "object" as const,
    properties: {
      enabled: {
        type: "boolean" as const,
        title: "Enabled",
      },
    },
  },
  uiSchema: {
    enabled: {
      "ui:data-cy": "enabled-checkbox",
    },
  },
};

const select = {
  formData: {},
  schema: {
    type: "object" as const,
    properties: {
      iceCream: {
        type: "string" as const,
        title: "Ice Cream",
        default: "vanilla",
        oneOf: [
          {
            type: "string" as const,
            title: "Vanilla",
            enum: ["vanilla"],
          },
          {
            type: "string" as const,
            title: "Chocolate",
            enum: ["chocolate"],
          },
          {
            type: "string" as const,
            title: "Strawberry",
            enum: ["strawberry"],
          },
        ],
      },
    },
  },
  uiSchema: {
    iceCream: {
      "ui:enumDisabled": ["strawberry"],
    },
  },
};

const radioGroup = {
  formData: {},
  schema: {
    type: "object" as const,
    properties: {
      states: {
        type: "string" as const,
        title: "Tri-state Area",
        default: "ny",
        oneOf: [
          {
            type: "string" as const,
            title: "New York",
            enum: ["ny"],
          },
          {
            type: "string" as const,
            title: "New Jersey",
            description: "The Garden State",
            enum: ["nj"],
          },
          {
            type: "string" as const,
            title: "Connecticut",
            enum: ["ct"],
          },
        ],
      },
    },
  },
  uiSchema: {
    states: {
      "ui:enumDisabled": ["ct"],
      "ui:widget": "radio",
    },
  },
};

const segmentedControl = {
  formData: { size: "small" },
  schema: {
    type: "object" as const,
    properties: {
      size: {
        type: "string" as const,
        title: "Size",
        default: "small",
        oneOf: [
          {
            type: "string" as const,
            title: "Small",
            enum: ["small"],
          },
          {
            type: "string" as const,
            title: "Medium",
            enum: ["medium"],
          },
          {
            type: "string" as const,
            title: "Large",
            enum: ["large"],
          },
        ],
      },
    },
  },
  uiSchema: {
    size: {
      "ui:widget": widgets.SegmentedControlWidget,
    },
  },
};

const dateTimePicker = {
  formData: {},
  schema: {
    type: "object" as const,
    properties: {
      dateTime: {
        type: "string" as const,
        title: "Date Time Picker",
        default: new Date(
          "Tue Sep 16 2025 11:19:00 GMT-0400 (Eastern Daylight Time)",
        ).toString(),
      },
    },
  },
  uiSchema: {
    dateTime: {
      "ui:widget": "date-time",
    },
  },
};
