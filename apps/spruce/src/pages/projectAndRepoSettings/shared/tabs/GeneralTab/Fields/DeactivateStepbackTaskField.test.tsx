import { FieldProps } from "@rjsf/utils";
import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch as render,
  screen,
  stubGetClientRects,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  DeactivateStepbackTaskMutation,
  DeactivateStepbackTaskMutationVariables,
} from "gql/generated/types";
import { DEACTIVATE_STEPBACK_TASK } from "gql/mutations";
import { DeactivateStepbackTaskField } from ".";

const Field = () => (
  <MockedProvider mocks={[deactivateStepbackTaskMock]}>
    <DeactivateStepbackTaskField
      {...({} as unknown as FieldProps)}
      uiSchema={{
        "ui:options": {
          projectId: "evergreen",
        },
      }}
    />
  </MockedProvider>
);

describe("deactivateStepbackTask", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  it("renders the button properly", () => {
    const { Component } = RenderFakeToastContext(<Field />);
    render(<Component />);
    expect(
      screen.getByTestId("deactivate-stepback-button"),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("deactivate-stepback-modal"),
    ).not.toBeInTheDocument();
  });

  it("clicking on the button opens the modal with the confirm button disabled by default", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(<Field />);
    render(<Component />);
    await user.click(screen.getByTestId("deactivate-stepback-button"));
    expect(screen.getByTestId("deactivate-stepback-modal")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("deactivate-variant-name-input")).getByRole(
        "textbox",
      ),
    ).toHaveValue("");
    expect(
      within(screen.getByTestId("deactivate-task-name-input")).getByRole(
        "textbox",
      ),
    ).toHaveValue("");
    const confirmButton = screen.getByRole("button", {
      name: "Confirm",
    });
    expect(confirmButton).toHaveAttribute("aria-disabled", "true");
  });

  it("filling out all of the fields should enable the confirm button", async () => {
    const user = userEvent.setup();
    const { Component, dispatchToast } = RenderFakeToastContext(<Field />);
    render(<Component />);
    await user.click(screen.getByTestId("deactivate-stepback-button"));
    expect(screen.getByTestId("deactivate-stepback-modal")).toBeInTheDocument();

    await user.type(
      within(screen.getByTestId("deactivate-variant-name-input")).getByRole(
        "textbox",
      ),
      "ubuntu1604",
    );
    await user.type(
      within(screen.getByTestId("deactivate-task-name-input")).getByRole(
        "textbox",
      ),
      "js-test",
    );
    const confirmButton = screen.getByRole("button", {
      name: "Confirm",
    });
    expect(confirmButton).toBeEnabled();
    await user.click(confirmButton);
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledWith(
        "Stepback task was deactivated.",
      );
    });
  });
});

const deactivateStepbackTaskMock: ApolloMock<
  DeactivateStepbackTaskMutation,
  DeactivateStepbackTaskMutationVariables
> = {
  request: {
    query: DEACTIVATE_STEPBACK_TASK,
    variables: {
      projectId: "evergreen",
      buildVariantName: "ubuntu1604",
      taskName: "js-test",
    },
  },
  result: {
    data: {
      deactivateStepbackTask: true,
    },
  },
};
