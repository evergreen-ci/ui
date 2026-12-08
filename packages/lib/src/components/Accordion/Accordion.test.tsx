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
    await user.click(screen.getByTestId("accordion-toggle"));
    expect(screen.getByText("expanded")).toBeInTheDocument();
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.click(screen.getByTestId("accordion-toggle"));
    expect(screen.getByText("collapsed")).toBeInTheDocument();
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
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
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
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
    const caret = screen.getByRole("button", { name: "Accordion icon" });
    await user.click(caret);
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(onToggle).toHaveBeenCalledTimes(1);
    await user.keyboard("{Enter}");
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it("uses titleTag if provided", () => {
    const titleTag = () => <span data-testid="my-custom-tag" />;
    render(
      <Accordion title="accordion title" titleTag={titleTag}>
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("my-custom-tag")).toBeInTheDocument();
  });
  it("when controlled, accordion should be open if open prop is true", () => {
    const { rerender } = render(
      <Accordion open title="accordion title">
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    rerender(
      <Accordion open={false} title="accordion title">
        accordion content
      </Accordion>,
    );
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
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
    expect(screen.getByTestId("accordion-collapse-container")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.click(screen.getByTestId("accordion-toggle"));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
