import Cookies from "js-cookie";
import { expect, within } from "storybook/test";
import WithToastContext from "@evg-ui/lib/test_utils/toast-decorator";
import { CustomMeta, CustomStoryObj } from "@evg-ui/lib/test_utils/types";
import { mocks as projectMocks } from "components/ProjectSelect/testData";
import { SEEN_WATERFALL_ONBOARDING_TUTORIAL } from "constants/cookies";
import {
  getSpruceConfigMock,
  getUserSettingsMock,
} from "gql/mocks/getSpruceConfig";
import { PROJECT_BANNER, REPOTRACKER_ERROR, WATERFALL } from "gql/queries";
import { VERSION_LIMIT } from "./constants";
import { getWaterfallData } from "./testData";
import Waterfall from ".";

const projectIdentifier = "evergreen";
const route = `/project/${projectIdentifier}/waterfall`;

export default {
  component: Waterfall,
  decorators: [(Story: () => React.JSX.Element) => WithToastContext(Story)],
  parameters: {
    apolloClient: {
      mocks: [
        ...projectMocks,
        getSpruceConfigMock,
        getUserSettingsMock,
        {
          request: {
            query: PROJECT_BANNER,
            variables: { identifier: projectIdentifier },
          },
          result: {
            data: {
              project: {
                __typename: "Project",
                id: projectIdentifier,
                banner: null,
              },
            },
          },
        },
        {
          request: {
            query: REPOTRACKER_ERROR,
            variables: { projectIdentifier },
          },
          result: {
            data: {
              project: {
                __typename: "Project",
                id: projectIdentifier,
                repotrackerError: null,
              },
            },
          },
        },
        {
          request: {
            query: WATERFALL,
            variables: {
              options: {
                projectIdentifier,
                requesters: [],
                statuses: [],
                tasks: [],
                taskTags: [],
                variants: [],
                variantTags: [],
                includeAllBuildsAndTasks: true,
                omitInactiveBuilds: false,
                limit: VERSION_LIMIT,
                maxOrder: 0,
                minOrder: 0,
                revision: null,
              },
            },
          },
          result: { data: getWaterfallData([20, 19, 18, 17, 16]) },
        },
      ],
    },
    reactRouter: {
      initialEntries: [route],
      path: "/project/:projectIdentifier/waterfall",
      route,
    },
  },
} satisfies CustomMeta<typeof Waterfall>;

export const InvalidRegexFilters: CustomStoryObj<typeof Waterfall> = {
  beforeEach: () => {
    const seenTutorial = Cookies.get(SEEN_WATERFALL_ONBOARDING_TUTORIAL);
    Cookies.set(SEEN_WATERFALL_ONBOARDING_TUTORIAL, "true");
    return () => {
      if (seenTutorial === undefined) {
        Cookies.remove(SEEN_WATERFALL_ONBOARDING_TUTORIAL);
      } else {
        Cookies.set(SEEN_WATERFALL_ONBOARDING_TUTORIAL, seenTutorial);
      }
    };
  },
  play: async ({ canvas, userEvent }) => {
    const grid = await canvas.findByTestId("waterfall-sticky-header");
    const variant = within(
      canvas.getByTestId("build-variant-filter-input"),
    ).getByRole("textbox");
    const task = within(canvas.getByTestId("task-filter-input")).getByRole(
      "textbox",
    );
    const status = within(canvas.getByTestId("status-filter")).getByRole(
      "combobox",
    );
    const error = "Invalid regular expression";

    await userEvent.click(
      within(
        canvas.getByRole("radiogroup", {
          name: "Build Variant Filter Filter Type",
        }),
      ).getByRole("radio", { name: /Regex$/ }),
    );
    await userEvent.click(
      within(
        canvas.getByRole("radiogroup", { name: "Task Filter Filter Type" }),
      ).getByRole("radio", { name: /Regex$/ }),
    );
    const positions = () =>
      [variant, task, status, grid].map(
        (element) => element.getBoundingClientRect().top,
      );
    const initial = positions();

    await userEvent.type(task, "(");
    await expect(task).toHaveAccessibleDescription(error);
    await expect(positions()).toEqual(initial);

    await userEvent.type(variant, "[[");
    await expect(variant).toHaveAccessibleDescription(error);
    await expect(canvas.getAllByText(error)).toHaveLength(2);
    await expect(positions()).toEqual(initial);

    await userEvent.clear(task);
    await expect(canvas.getAllByText(error)).toHaveLength(1);
    await expect(positions()).toEqual(initial);

    await userEvent.clear(variant);
    await expect(canvas.queryByText(error)).not.toBeInTheDocument();
    await expect(positions()).toEqual(initial);

    await userEvent.type(task, "(");
    await expect(canvas.getByText(error)).toBeVisible();
  },
};
