import { render, screen, userEvent } from "test_utils";
import Accordion from ".";

describe("accordion", () => {
  it("properly expands and collapses", async () => {
    const user = userEvent.setup();
    render(
      <Accordion title="collapsed" toggledTitle="expanded">
        accordion content
      </Accordion>,
    );
    await user.click(screen.getByRole("button", { name: "collapsed" }));
    expect(screen.getByText("expanded")).toBeInTheDocument();
    expect(screen.getByTestId("accordion-trigger")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "expanded" }));
    expect(screen.getByText("collapsed")).toBeInTheDocument();
    expect(screen.getByTestId("accordion-trigger")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("should be expanded if defaultOpen is true", () => {
    render(
      <Accordion defaultOpen title="accordion title">
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("accordion-trigger")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("calls onToggle once per mouse or keyboard activation of the caret", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <Accordion onToggle={onToggle} title="accordion title">
        accordion content
      </Accordion>,
    );
    const caret = screen.getByRole("button", { name: "accordion title" });
    await user.click(caret);
    expect(caret).toHaveAttribute("aria-expanded", "true");
    expect(onToggle).toHaveBeenCalledTimes(1);
    await user.keyboard("{Enter}");
    expect(caret).toHaveAttribute("aria-expanded", "false");
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it("does not toggle the panel when a sibling header action is used", async () => {
    const user = userEvent.setup();
    render(
      <Accordion
        headerActions={<input aria-label="Select all" type="checkbox" />}
        triggerLabel="Build variant tasks"
      >
        accordion content
      </Accordion>,
    );
    const trigger = screen.getByRole("button", { name: "Build variant tasks" });
    const checkbox = screen.getByRole("checkbox", { name: "Select all" });

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(checkbox).toBeChecked();
  });
  it("when controlled, accordion should be open if open prop is true", () => {
    const { rerender } = render(
      <Accordion open title="accordion title">
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("accordion-trigger")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    rerender(
      <Accordion open={false} title="accordion title">
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("accordion-trigger")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
  it("when controlled, accordion should call a callback when the user toggles it open or closed", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <Accordion onToggle={onToggle} open title="accordion title">
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("accordion-trigger")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "accordion title" }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
