import { expect } from "storybook/test";
import WithToastContext from "@evg-ui/lib/test_utils/toast-decorator";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { mocks, patchQuery } from "./testData";
import ConfigurePatchCore from ".";

export default {
  component: ConfigurePatchCore,
  title: "pages/configurePatch/configurePatchCore",
  decorators: [(Story: () => React.JSX.Element) => WithToastContext(Story)],
  parameters: {
    apolloClient: {
      mocks,
    },
    reactRouter: {
      initialEntries: [`/patch/${patchQuery.patch.id}/configure`],
      path: "/patch/:patchId/configure/*",
      route: `/patch/${patchQuery.patch.id}/configure/tasks`,
    },
  },
} satisfies CustomMeta<typeof ConfigurePatchCore>;

export const ConfigureTasksDefault: CustomStoryObj<typeof ConfigurePatchCore> =
  {
    render: (args) => <ConfigurePatchCore {...args} />,
    args: {
      patch: patchQuery.patch,
    },
  };

export const InvalidTaskRegex: CustomStoryObj<typeof ConfigurePatchCore> = {
  ...ConfigureTasksDefault,
  play: async ({ canvas, userEvent }) => {
    const search = await canvas.findByPlaceholderText("Search tasks regex");
    const checkbox = await canvas.findByRole("checkbox", {
      name: /Select all tasks/,
    });
    const tasks = canvas.getByTestId("configurePatch-tasks");
    const panel = canvas.getByRole("tabpanel", { name: "Configure" });
    const positions = () => {
      const panelTop = panel.getBoundingClientRect().top;
      return [search, checkbox, tasks].map(
        (element) => element.getBoundingClientRect().top - panelTop,
      );
    };
    await search.ownerDocument.fonts.ready;
    const initial = positions();

    await userEvent.type(search, "(");
    await expect(search).toHaveAccessibleDescription("Invalid input");
    await expect(positions()).toEqual(initial);

    await userEvent.clear(search);
    await expect(canvas.queryByText("Invalid input")).not.toBeInTheDocument();
    await expect(positions()).toEqual(initial);

    await userEvent.type(search, "(");
    await expect(canvas.getByText("Invalid input")).toBeVisible();
  },
};
