import { InMemoryCache } from "@apollo/client";
import {
  MockedProvider,
  renderWithRouterMatch as render,
  screen,
  stubGetClientRects,
  userEvent,
  waitFor,
  within,
} from "@evg-ui/lib/test_utils";
import * as db from "components/TaskReview/db";
import { getTaskRoute, getVariantHistoryRoute } from "constants/routes";
import { SortDirection, TaskSortCategory } from "gql/generated/types";
import { VERSION_TASKS } from "gql/queries";
import { TaskTab } from "types/task";
import { versionTasks } from "./testData";
import { VersionTasksTable, getInitialState } from ".";

vi.spyOn(db, "setItem");
vi.spyOn(db, "setItems");

const versionId = versionTasks.data.version.id;
const tasks = versionTasks.data.version.tasks.data;

const cache = new InMemoryCache({
  typePolicies: {
    Task: {
      fields: {
        reviewed: {
          read(existing) {
            return existing ?? false;
          },
        },
      },
    },
  },
});

cache.writeQuery({
  query: VERSION_TASKS,
  variables: { versionId },
  data: versionTasks.data,
});

const getRows = () =>
  within(screen.getByTestId("tasks-table")).queryAllByTestId("via-table-row");

const getToggle = (taskId?: string) =>
  within(screen.getByTestId(`reviewed-${taskId}`)).getByRole("switch");

describe("VersionTasksTable", () => {
  beforeAll(() => {
    stubGetClientRects();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all rows", () => {
    render(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} />
      </MockedProvider>,
    );
    expect(getRows()).toHaveLength(4);
  });

  it("opens nested row on click", async () => {
    const user = userEvent.setup();
    render(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} />
      </MockedProvider>,
    );
    expect(screen.queryByText("e2e_spruce_0")).toBeNull();
    const expandRowButton = within(getRows()[3]).getByRole("button");
    await user.click(expandRowButton);
    expect(screen.queryByText("e2e_spruce_0")).toBeVisible();
  });

  it("uses unique row identities when an execution task is also a top-level result", async () => {
    const user = userEvent.setup();
    const duplicateKeyWarnings: unknown[][] = [];
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation((...args) => {
        if (
          typeof args[0] === "string" &&
          args[0].includes("Encountered two children with the same key")
        ) {
          duplicateKeyWarnings.push(args);
        }
      });
    const displayTask = tasks[3];
    const executionTask = displayTask.executionTasksFull?.[0];
    const filteredTasks = [executionTask, displayTask].filter(
      (task): task is NonNullable<typeof task> => task !== undefined,
    );
    const { rerender } = render(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} tasks={filteredTasks} />
      </MockedProvider>,
    );

    const displayTaskRow = getRows()[1];
    await user.click(within(displayTaskRow).getByRole("button"));
    expect(screen.getAllByText("e2e_spruce_0")).toHaveLength(2);

    await user.click(within(displayTaskRow).getByRole("button"));
    expect(getRows()).toHaveLength(2);

    rerender(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} tasks={[displayTask]} />
      </MockedProvider>,
    );
    expect(screen.queryByText("e2e_spruce_0")).not.toBeInTheDocument();
    expect(getRows()).toHaveLength(1);
    consoleError.mockRestore();
    expect(duplicateKeyWarnings).toHaveLength(0);
  });

  it("links the variant column to the variant history page using the task's project identifier", () => {
    render(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} />
      </MockedProvider>,
    );
    const variantLink = within(getRows()[0]).getByRole("link", {
      name: tasks[0].buildVariantDisplayName ?? "",
    });
    expect(variantLink).toHaveAttribute(
      "href",
      getVariantHistoryRoute(
        tasks[0].project?.identifier ?? "",
        tasks[0].buildVariant,
      ),
    );
  });

  it("links the last completed run status when one exists", () => {
    render(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} />
      </MockedProvider>,
    );
    const prevTaskCompleted = tasks[0].baseTask?.prevTaskCompleted;
    const expectedHref = getTaskRoute(prevTaskCompleted?.id ?? "", {
      execution: prevTaskCompleted?.execution,
      tab: TaskTab.History,
    });

    const firstRow = getRows()[0];
    const lastRunStatusCell = within(
      firstRow.querySelector('[data-column="last-run-status"]') as HTMLElement,
    );

    expect(screen.getByText("Last Run Status")).toBeVisible();
    expect(lastRunStatusCell.getByRole("link")).toHaveAttribute(
      "href",
      expectedHref,
    );
  });

  it("leaves the last completed run status empty when none exists", () => {
    render(
      <MockedProvider cache={cache}>
        <VersionTasksTable {...sharedProps} />
      </MockedProvider>,
    );
    const secondRow = getRows()[1];
    const lastRunStatusCell = within(
      secondRow.querySelector('[data-column="last-run-status"]') as HTMLElement,
    );
    expect(lastRunStatusCell.queryByRole("link")).toBeNull();
  });

  it("calls clearQueryParams function when button is clicked", async () => {
    const user = userEvent.setup();
    const clearQueryParams = vi.fn();
    render(
      <MockedProvider cache={cache}>
        <VersionTasksTable
          {...sharedProps}
          clearQueryParams={clearQueryParams}
        />
      </MockedProvider>,
    );
    expect(getRows()).toHaveLength(4);
    await user.click(screen.getByTestId("clear-all-filters"));
    expect(clearQueryParams).toHaveBeenCalledTimes(1);
  });

  describe("marking tasks as reviewed", () => {
    it("allows toggling a task", async () => {
      const user = userEvent.setup();
      render(
        <MockedProvider cache={cache}>
          <VersionTasksTable {...sharedProps} />
        </MockedProvider>,
      );
      expect(screen.queryAllByLabelText("Mark as reviewed")).toHaveLength(4);

      expect(getToggle(tasks[0].id)).toBeEnabled();
      expect(getToggle(tasks[0].id)).not.toBeChecked();

      // Click once to mark as reviewed.
      await user.click(getToggle(tasks[0].id));
      await waitFor(() => {
        expect(getToggle(tasks[0].id)).toBeChecked();
      });
      expect(db.setItem).toHaveBeenCalledExactlyOnceWith(
        [tasks[0].id, tasks[0].execution],
        true,
      );

      // Click again to mark as unreviewed.
      await user.click(getToggle(tasks[0].id));
      await waitFor(() => {
        expect(getToggle(tasks[0].id)).not.toBeChecked();
      });
      await waitFor(() => {
        expect(db.setItem).toHaveBeenCalledTimes(2);
      });
      expect(db.setItem).toHaveBeenLastCalledWith(
        [tasks[0].id, tasks[0].execution],
        false,
      );
    });

    it("disables the toggle for successful tasks", async () => {
      render(
        <MockedProvider cache={cache}>
          <VersionTasksTable {...sharedProps} />
        </MockedProvider>,
      );

      expect(getToggle(tasks[1].id)).toBeDisabled();
    });

    it("toggling a display task marks unsuccessful children", async () => {
      const user = userEvent.setup();
      render(
        <MockedProvider cache={cache}>
          <VersionTasksTable {...sharedProps} />
        </MockedProvider>,
      );
      expect(screen.queryAllByLabelText("Mark as reviewed")).toHaveLength(4);

      expect(getToggle(tasks[3].id)).toBeEnabled();
      expect(getToggle(tasks[3].id)).not.toBeChecked();

      await user.click(getToggle(tasks[3].id));
      expect(db.setItem).not.toHaveBeenCalled();
      expect(db.setItems).toHaveBeenCalledOnce();

      await user.click(
        within(getRows()[3]).getByRole("button", { name: "Expand row" }),
      );

      expect(getToggle(tasks[3].id)).toBeChecked();

      const executionTaskIds = (tasks[3].executionTasksFull ?? []).map(
        ({ id }) => id,
      );
      expect(getToggle(executionTaskIds[0])).toBeChecked();
      expect(getToggle(executionTaskIds[1])).toBeChecked();
      expect(getToggle(executionTaskIds[2])).toBeChecked();
      expect(getToggle(executionTaskIds[3])).not.toBeChecked();

      await user.click(getToggle(executionTaskIds[0]));
      await waitFor(() => {
        expect(getToggle(executionTaskIds[0])).not.toBeChecked();
      });
      expect(db.setItem).toHaveBeenNthCalledWith(
        1,
        [
          tasks?.[3]?.executionTasksFull?.[0]?.id,
          tasks?.[3]?.executionTasksFull?.[0]?.execution,
        ],
        false,
      );
      expect(db.setItem).toHaveBeenNthCalledWith(
        2,
        [tasks[3].id, tasks[3].execution],
        false,
      );

      expect(getToggle(tasks[3].id)).not.toBeChecked();

      await user.click(getToggle(executionTaskIds[1]));
      await user.click(getToggle(executionTaskIds[2]));
      await waitFor(() => {
        expect(getToggle(executionTaskIds[1])).not.toBeChecked();
      });
      expect(getToggle(executionTaskIds[2])).not.toBeChecked();
      expect(getToggle(tasks[3].id)).not.toBeChecked();
    });
  });
});

const sharedProps = {
  clearQueryParams: () => {},
  filteredCount: tasks.length,
  isPatch: false,
  isRowSelected: () => false,
  limit: 10,
  loading: false,
  onFilterChange: () => {},
  onToggleAll: () => {},
  onToggleRows: () => {},
  page: 0,
  selectedCount: 0,
  tasks,
  totalCount: tasks.length,
  versionId,
};

describe("getInitialState", () => {
  it("should get the correct initialSort when passed in sorts key", () => {
    const { initialSorting } = getInitialState({
      sorts: `${TaskSortCategory.Variant}:${SortDirection.Asc};${TaskSortCategory.Status}:${SortDirection.Asc};${TaskSortCategory.Name}:${SortDirection.Desc}`,
    });
    expect(initialSorting).toEqual([
      {
        desc: false,
        id: TaskSortCategory.Variant,
      },
      {
        desc: false,
        id: TaskSortCategory.Status,
      },
      {
        desc: true,
        id: TaskSortCategory.Name,
      },
    ]);
  });
});
