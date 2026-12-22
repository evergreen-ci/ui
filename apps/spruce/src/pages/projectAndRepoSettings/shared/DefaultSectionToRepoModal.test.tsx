import { RenderFakeToastContext } from "@evg-ui/lib/context/toast/__mocks__";
import {
  MockedProvider,
  renderWithRouterMatch as render,
  screen,
  stubGetClientRects,
  userEvent,
  waitFor,
} from "@evg-ui/lib/test_utils";
import { ApolloMock } from "@evg-ui/lib/test_utils/types";
import {
  DefaultSectionToRepoMutation,
  DefaultSectionToRepoMutationVariables,
  ProjectSettingsSection,
} from "gql/generated/types";
import { DEFAULT_SECTION_TO_REPO } from "gql/mutations";
import { DefaultSectionToRepoModal } from "./DefaultSectionToRepoModal";

const renderModal = (handleClose: () => void) => {
  const { Component, dispatchToast } = RenderFakeToastContext(
    <MockedProvider mocks={[defaultSectionToRepoMock]}>
      <DefaultSectionToRepoModal
        handleClose={handleClose}
        open
        projectId="evergreen"
        section={ProjectSettingsSection.Access}
      />
    </MockedProvider>,
  );
  render(<Component />);
  return { dispatchToast };
};

describe("defaultSectionToRepoModal", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  it("requires typing confirm before defaulting the section to repo", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();
    const { dispatchToast } = renderModal(handleClose);

    const confirmButton = screen.getByRole("button", { name: "Confirm" });
    const confirmInput = screen.getByRole("textbox", {
      name: 'Type "confirm" to confirm',
    });
    expect(confirmButton).toBeDisabled();
    await user.type(confirmInput, "confir");
    expect(confirmButton).toBeDisabled();
    await user.type(confirmInput, "m");
    expect(confirmButton).toBeEnabled();

    await user.click(confirmButton);
    expect(handleClose).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(dispatchToast.success).toHaveBeenCalledWith(
        "Successfully defaulted page to repo",
      );
    });
  });

  it.each(["Cancel", "Close dialog"])(
    "closes without defaulting when %s is clicked",
    async (name) => {
      const user = userEvent.setup();
      const handleClose = vi.fn();
      const { dispatchToast } = renderModal(handleClose);

      await user.click(screen.getByRole("button", { name }));

      expect(handleClose).toHaveBeenCalledTimes(1);
      expect(dispatchToast.success).not.toHaveBeenCalled();
      expect(dispatchToast.error).not.toHaveBeenCalled();
    },
  );

  it("closes without defaulting when Escape is pressed", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();
    const { dispatchToast } = renderModal(handleClose);

    await user.keyboard("{Escape}");

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(dispatchToast.success).not.toHaveBeenCalled();
    expect(dispatchToast.error).not.toHaveBeenCalled();
  });
});

const defaultSectionToRepoMock: ApolloMock<
  DefaultSectionToRepoMutation,
  DefaultSectionToRepoMutationVariables
> = {
  request: {
    query: DEFAULT_SECTION_TO_REPO,
    variables: {
      projectId: "evergreen",
      section: ProjectSettingsSection.Access,
    },
  },
  result: {
    data: {
      defaultSectionToRepo: "evergreen",
    },
  },
};
