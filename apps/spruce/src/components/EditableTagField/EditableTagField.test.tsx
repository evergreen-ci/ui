import { render, screen, userEvent } from "@evg-ui/lib/test_utils";
import { EditableTagField } from ".";

const editableTags = [
  { key: "keyA", value: "valueA" },
  {
    key: "keyB",
    value: "valueB",
  },
  {
    key: "keyC",
    value: "valueC",
  },
];

const defaultData = [...editableTags];
describe("editableTagField", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("renders editable tags", async () => {
    let data = [...defaultData];
    const updateData = vi.fn((x) => {
      data = x;
    });

    render(
      <EditableTagField
        buttonText="Add Tag"
        inputTags={editableTags}
        onChange={updateData}
      />,
    );

    expect(screen.queryAllByTestId("user-tag-row")).toHaveLength(3);
    expect(screen.queryByText("hiddenField")).toBeNull();
    expect(data).toStrictEqual(defaultData);
  });

  it("editing a tag value should update the tags", async () => {
    let data = [...defaultData];
    const updateData = vi.fn((x) => {
      data = x;
    });

    const user = userEvent.setup();
    render(
      <EditableTagField
        buttonText="Add Tag"
        inputTags={editableTags}
        onChange={updateData}
      />,
    );

    expect(data).toStrictEqual(defaultData);
    expect(screen.queryAllByTestId("user-tag-trash-icon")[0]).toBeVisible();

    await user.clear(screen.getAllByRole("textbox", { name: "Value" })[0]);
    await user.type(
      screen.getAllByRole("textbox", { name: "Value" })[0],
      "new value",
    );

    expect(screen.queryAllByTestId("user-tag-edit-icon")[0]).toBeVisible();
    screen.getByRole("button", { name: "Update tag" }).focus();
    await user.keyboard("{Enter}");

    expect(updateData).toHaveBeenCalledWith([
      { key: "keyA", value: "new value" },
      ...defaultData.slice(1, 3),
    ]);
    expect(data).toStrictEqual([
      { key: "keyA", value: "new value" },
      ...defaultData.slice(1, 3),
    ]);
  });

  it("deleting a tag should remove it from the array", async () => {
    let data = [...defaultData];
    const updateData = vi.fn((x) => {
      data = x;
    });

    const user = userEvent.setup();
    render(
      <EditableTagField
        buttonText="Add Tag"
        inputTags={editableTags}
        onChange={updateData}
      />,
    );

    expect(data).toStrictEqual(defaultData);
    expect(screen.queryAllByTestId("user-tag-trash-icon")[0]).toBeVisible();

    screen.getAllByRole("button", { name: "Delete Tag" })[0].focus();
    await user.keyboard("{Enter}");

    expect(updateData).toHaveBeenCalledWith([...defaultData.slice(1, 3)]);
    expect(data).toStrictEqual([...defaultData.slice(1, 3)]);
    expect(screen.queryByText("keyA")).toBeNull();
  });

  it("editing a tag key should remove the old tag and replace it with a newer tag with the updated key", async () => {
    let data = [...defaultData];
    const updateData = vi.fn((x) => {
      data = x;
    });

    const user = userEvent.setup();
    render(
      <EditableTagField
        buttonText="Add Tag"
        inputTags={editableTags}
        onChange={updateData}
      />,
    );

    expect(data).toStrictEqual(defaultData);
    expect(screen.queryAllByTestId("user-tag-trash-icon")[0]).toBeVisible();

    await user.clear(screen.getAllByRole("textbox", { name: "Key" })[0]);
    await user.type(
      screen.getAllByRole("textbox", { name: "Key" })[0],
      "new key",
    );

    expect(screen.queryAllByTestId("user-tag-edit-icon")[0]).toBeVisible();
    await user.click(screen.queryAllByTestId("user-tag-edit-icon")[0]);

    expect(updateData).toHaveBeenCalledWith([
      { ...defaultData[0], key: "new key" },
      ...defaultData.slice(1, 3),
    ]);
    expect(data).toStrictEqual([
      { ...defaultData[0], key: "new key" },
      ...defaultData.slice(1, 3),
    ]);
  });

  it("renaming a tag key to an existing key should disable saving", async () => {
    const updateData = vi.fn();

    const user = userEvent.setup();
    render(
      <EditableTagField
        buttonText="Add Tag"
        inputTags={editableTags}
        onChange={updateData}
      />,
    );

    const keyInput = screen.getAllByRole("textbox", { name: "Key" })[0];
    await user.clear(keyInput);
    await user.type(keyInput, "keyB");

    const updateButton = screen.getByRole("button", { name: "Update tag" });
    expect(updateButton).toBeDisabled();
    await user.click(updateButton);
    expect(updateData).not.toHaveBeenCalled();
  });

  it("should be able to add an new tag with the add tag button", async () => {
    let data = [...defaultData];
    const updateData = vi.fn((x) => {
      data = x;
    });

    const user = userEvent.setup();
    render(
      <EditableTagField
        buttonText="Add Tag"
        inputTags={editableTags}
        onChange={updateData}
      />,
    );

    expect(data).toStrictEqual(defaultData);
    expect(screen.queryAllByTestId("user-tag-row")).toHaveLength(3);
    expect(screen.queryByTestId("add-tag-button")).toBeVisible();

    // @ts-expect-error: FIXME. This comment was added by an automated script.
    await user.click(screen.queryByTestId("add-tag-button"));

    expect(screen.queryByTestId("add-tag-button")).toBeNull();
    expect(screen.queryAllByTestId("user-tag-trash-icon")[3]).toBeVisible();
    expect(screen.queryAllByTestId("user-tag-row")).toHaveLength(4);

    await user.clear(screen.getAllByRole("textbox", { name: "Key" })[3]);
    await user.type(
      screen.getAllByRole("textbox", { name: "Key" })[3],
      "new key",
    );

    await user.clear(screen.getAllByRole("textbox", { name: "Value" })[3]);
    await user.type(
      screen.getAllByRole("textbox", { name: "Value" })[3],
      "new value",
    );

    expect(screen.queryAllByTestId("user-tag-edit-icon")).toHaveLength(1);
    await user.click(screen.queryAllByTestId("user-tag-edit-icon")[0]);

    expect(updateData).toHaveBeenCalledTimes(1);
    expect(data).toStrictEqual([
      ...defaultData,
      { key: "new key", value: "new value" },
    ]);
  });
});
