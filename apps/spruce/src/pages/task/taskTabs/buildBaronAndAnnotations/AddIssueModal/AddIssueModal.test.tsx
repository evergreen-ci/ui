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
  AddAnnotationIssueMutation,
  AddAnnotationIssueMutationVariables,
} from "gql/generated/types";
import { getSpruceConfigMock } from "gql/mocks/getSpruceConfig";
import { ADD_ANNOTATION } from "gql/mutations";
import { AddIssueModal as AddIssueModalToTest } from ".";

const AddIssueModal = (
  props: Omit<
    React.ComponentProps<typeof AddIssueModalToTest>,
    "execution" | "taskId" | "visible"
  >,
) => (
  <MockedProvider mocks={[getSpruceConfigMock, addAnnotationMock]}>
    <AddIssueModalToTest
      data-testid="add-issue-modal"
      execution={0}
      taskId="1"
      visible
      {...props}
    />
  </MockedProvider>
);
describe("addIssueModal", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  it("should have submit disabled by default when all the fields are empty", async () => {
    const { Component } = RenderFakeToastContext(
      <AddIssueModal
        closeModal={vi.fn()}
        isIssue
        setSelectedRowKey={vi.fn()}
      />,
    );
    render(<Component />);

    await waitFor(() => {
      checkModalVisibility();
    });

    expect(getInput("issue-url")).toHaveValue("");
    expect(
      screen.getByRole("button", {
        name: "Add issue",
      }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("entering values should enable the submit button", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <AddIssueModal
        closeModal={vi.fn()}
        isIssue
        setSelectedRowKey={vi.fn()}
      />,
    );
    render(<Component />);

    await waitFor(() => {
      checkModalVisibility();
    });

    expect(getInput("issue-url")).toHaveValue("");
    await user.type(
      getInput("issue-url"),
      "https://jira.mongodb.org/browse/EVG-123",
    );
    expect(
      screen.getByRole("button", {
        name: "Add issue",
      }),
    ).not.toHaveAttribute("aria-disabled", "true");
  });

  it("entering an invalid confidence score should disable the submit button", async () => {
    const user = userEvent.setup();
    const { Component } = RenderFakeToastContext(
      <AddIssueModal
        closeModal={vi.fn()}
        isIssue
        setSelectedRowKey={vi.fn()}
      />,
    );
    render(<Component />);

    await waitFor(() => {
      checkModalVisibility();
    });

    expect(getInput("issue-url")).toHaveValue("");
    await user.type(
      getInput("issue-url"),
      "https://jira.mongodb.org/browse/EVG-123",
    );

    const confirmButton = screen.getByRole("button", {
      name: "Add issue",
    });

    await user.type(getInput("confidence-level"), "not a number");
    expect(confirmButton).toHaveAttribute("aria-disabled", "true");

    await user.clear(getInput("confidence-level"));
    await user.type(getInput("confidence-level"), "110");
    expect(confirmButton).toHaveAttribute("aria-disabled", "true");

    await user.clear(getInput("confidence-level"));
    await user.type(getInput("confidence-level"), "80");
    expect(confirmButton).not.toHaveAttribute("aria-disabled", "true");
  }, 15000);

  it("should be able to successfully add annotation", async () => {
    const user = userEvent.setup();
    const setSelectedRowKey = vi.fn();
    const { Component, dispatchToast } = RenderFakeToastContext(
      <AddIssueModal
        closeModal={vi.fn()}
        isIssue
        setSelectedRowKey={setSelectedRowKey}
      />,
    );
    render(<Component />);

    await waitFor(() => {
      checkModalVisibility();
    });

    await user.type(
      getInput("issue-url"),
      "https://jira.mongodb.org/browse/EVG-123",
    );
    await user.type(getInput("confidence-level"), "12");

    const confirmButton = screen.getByRole("button", {
      name: "Add issue",
    });
    await waitFor(() => {
      expect(confirmButton).not.toHaveAttribute("aria-disabled", "true");
    });
    await user.click(confirmButton);
    await waitFor(() => expect(dispatchToast.success).toHaveBeenCalledTimes(1));
    expect(setSelectedRowKey).toHaveBeenCalledWith("EVG-123");
  }, 15000);
});

const getInput = (testId: string) =>
  within(screen.getByTestId(testId)).getByRole("textbox");

const checkModalVisibility = () => {
  expect(screen.getByTestId("add-issue-modal")).toBeVisible();
  expect(getInput("issue-url")).toBeVisible();
  expect(getInput("confidence-level")).toBeVisible();
};

const addAnnotationMock: ApolloMock<
  AddAnnotationIssueMutation,
  AddAnnotationIssueMutationVariables
> = {
  request: {
    query: ADD_ANNOTATION,
    variables: {
      opts: {
        taskId: "1",
        execution: 0,
        issue: {
          url: "https://jira.mongodb.org/browse/EVG-123",
          issueKey: "EVG-123",
          confidenceScore: 0.12,
        },
        isIssue: true,
      },
    },
  },
  result: {
    data: {
      addAnnotationIssue: true,
    },
  },
};
