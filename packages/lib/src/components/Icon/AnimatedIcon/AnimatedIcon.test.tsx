import { forwardRef } from "react";
import { render, screen, userEvent } from "test_utils";
import AnimatedIcon from ".";

// Mock an SVG component to be passed as the icon prop
const MockIcon = forwardRef<SVGSVGElement>((props, ref) => (
  <svg ref={ref} data-testid="test-svg" {...props} />
));
MockIcon.displayName = "MockIcon";

describe("AnimatedIcon", () => {
  it("renders the icon correctly", () => {
    render(<AnimatedIcon icon={MockIcon} />);
    const svgElement = screen.getByTestId("test-svg");
    expect(svgElement).toBeInTheDocument();
  });

  it("pauses animations by default on page load", () => {
    const pauseAnimationsMock = vi.fn();
    const unpauseAnimationsMock = vi.fn();

    // Mock the SVG's pauseAnimations and unpauseAnimations methods
    const MockIconWithAnimations = forwardRef<SVGSVGElement>((props, ref) => (
      <svg
        ref={(el) => {
          if (el) {
            el.pauseAnimations = pauseAnimationsMock;
            el.unpauseAnimations = unpauseAnimationsMock;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }
        }}
        {...props}
      >
        <animate />
      </svg>
    ));
    MockIconWithAnimations.displayName = "MockIconWithAnimations";

    render(<AnimatedIcon icon={MockIconWithAnimations} />);
    expect(pauseAnimationsMock).toHaveBeenCalled();
    expect(unpauseAnimationsMock).not.toHaveBeenCalled();
  });

  it("unpauses animations on mouse enter and pauses them again on mouse leave", async () => {
    const pauseAnimationsMock = vi.fn();
    const unpauseAnimationsMock = vi.fn();

    const MockIconWithAnimations = forwardRef<SVGSVGElement>((props, ref) => (
      <svg
        ref={(el) => {
          if (el) {
            el.pauseAnimations = pauseAnimationsMock;
            el.unpauseAnimations = unpauseAnimationsMock;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }
        }}
        data-testid="test-svg"
        {...props}
      >
        <animate />
      </svg>
    ));
    MockIconWithAnimations.displayName = "MockIconWithAnimations";

    const user = userEvent.setup();
    render(<AnimatedIcon icon={MockIconWithAnimations} />);

    const svgElement = screen.getByTestId("test-svg");

    // Mouse enter triggers unpauseAnimations
    await user.hover(svgElement);
    expect(unpauseAnimationsMock).toHaveBeenCalled();

    // Mouse leave triggers pauseAnimations
    await user.unhover(svgElement);
    expect(pauseAnimationsMock).toHaveBeenCalled();
  });
});
