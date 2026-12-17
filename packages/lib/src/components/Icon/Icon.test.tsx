import { IconContextProvider, isComponentGlyph } from "@via-ds/icons";
import { render, screen } from "test_utils";
import { ParsleyLogo } from "./icons";
import { Icon } from ".";

describe("Icon", () => {
  it("renders a Via glyph", () => {
    render(<Icon data-testid="via-glyph" glyph="Checkmark" />);
    expect(screen.getByTestId("via-glyph")).toBeInTheDocument();
  });

  it("carries the isGlyph marker so LG glyph-slot components (SideNavGroup etc.) accept it", () => {
    expect(isComponentGlyph(<Icon glyph="Expand" />)).toBe(true);
    expect(isComponentGlyph(<Icon glyph="Checkmark" />)).toBe(true);
  });

  it("defaults to 16px", () => {
    render(<Icon data-testid="default" glyph="Checkmark" />);
    expect(screen.getByTestId("default")).toHaveAttribute("width", "16");
  });

  it("ignores IconContext size, matching LeafyGreen behavior", () => {
    render(
      <IconContextProvider size="large">
        <Icon data-testid="default" glyph="Checkmark" />
        <Icon data-testid="explicit" glyph="Checkmark" size="small" />
      </IconContextProvider>,
    );
    expect(screen.getByTestId("default")).toHaveAttribute("width", "16");
    expect(screen.getByTestId("explicit")).toHaveAttribute("width", "14");
  });

  it('maps the legacy LG "default" size key to 16px (injected by LG IconButton via cloneElement)', () => {
    render(
      <>
        <Icon data-testid="via" glyph="Checkmark" size={"default" as never} />
        <Icon data-testid="local" glyph="GitHub" size={"default" as never} />
      </>,
    );
    expect(screen.getByTestId("via")).toHaveAttribute("width", "16");
    expect(screen.getByTestId("local")).toHaveAttribute("width", "16");
  });

  it("renders seasonal logos at their intrinsic default size with artwork intact", () => {
    render(<Icon data-testid="winter" glyph="WinterLogo" />);
    const svg = screen.getByTestId("winter");
    expect(svg).toHaveAttribute("width", "54");
    expect(svg).toHaveAttribute("height", "54");
    expect(svg).toHaveAttribute("viewBox", "0 0 40 39");
    // SMIL animation and custom fills survive the factory's content passthrough
    expect(svg.querySelector("animateTransform")).not.toBeNull();
    expect(svg.querySelector('[fill="#00a35c"]')).not.toBeNull();
  });

  it("honors explicit sizes on seasonal logos", () => {
    render(<Icon data-testid="winter" glyph="WinterLogo" size={32} />);
    expect(screen.getByTestId("winter")).toHaveAttribute("width", "32");
  });

  it("renders a local glyph", () => {
    render(<Icon data-testid="local-glyph" glyph="GitHub" />);
    expect(screen.getByTestId("local-glyph")).toBeInTheDocument();
  });

  it("preserves custom Parsley logo colors", () => {
    render(
      <ParsleyLogo
        data-testid="parsley-logo"
        leftFill="#001100"
        leftStroke="#002200"
        rightFill="#003300"
        stroke="#004400"
        useStroke
      />,
    );
    const svg = screen.getByTestId("parsley-logo");
    expect(svg.style.getPropertyValue("--parsley-left-base-fill")).toBe(
      "#001100",
    );
    expect(svg.style.getPropertyValue("--parsley-left-stroke")).toBe("#002200");
    expect(svg.style.getPropertyValue("--parsley-right-base-fill")).toBe(
      "#003300",
    );
    expect(svg.style.getPropertyValue("--parsley-left-fill")).toBe("#004400");
    expect(svg.style.getPropertyValue("--parsley-right-fill")).toBe("#004400");
  });

  it("resolves preset and numeric sizes for Via glyphs", () => {
    render(
      <>
        <Icon data-testid="small" glyph="Checkmark" size="small" />
        <Icon data-testid="medium" glyph="Checkmark" size="medium" />
        <Icon data-testid="large" glyph="Checkmark" size="large" />
        <Icon data-testid="numeric" glyph="Checkmark" size={32} />
      </>,
    );
    expect(screen.getByTestId("small")).toHaveAttribute("width", "14");
    expect(screen.getByTestId("medium")).toHaveAttribute("width", "16");
    expect(screen.getByTestId("large")).toHaveAttribute("width", "20");
    expect(screen.getByTestId("numeric")).toHaveAttribute("width", "32");
  });

  it("maps xlarge to 24px for Via glyphs", () => {
    render(<Icon data-testid="xlarge" glyph="Checkmark" size="xlarge" />);
    expect(screen.getByTestId("xlarge")).toHaveAttribute("width", "24");
  });

  it("resolves preset and numeric sizes for local glyphs", () => {
    render(
      <>
        <Icon data-testid="small" glyph="GitHub" size="small" />
        <Icon data-testid="medium" glyph="GitHub" size="medium" />
        <Icon data-testid="large" glyph="GitHub" size="large" />
        <Icon data-testid="numeric" glyph="GitHub" size={32} />
      </>,
    );
    expect(screen.getByTestId("small")).toHaveAttribute("width", "14");
    expect(screen.getByTestId("medium")).toHaveAttribute("width", "16");
    expect(screen.getByTestId("large")).toHaveAttribute("width", "20");
    expect(screen.getByTestId("numeric")).toHaveAttribute("width", "32");
  });

  it("maps xlarge to 24px for local glyphs", () => {
    render(<Icon data-testid="xlarge" glyph="GitHub" size="xlarge" />);
    expect(screen.getByTestId("xlarge")).toHaveAttribute("width", "24");
  });

  it("renders an accessible title when provided", () => {
    render(<Icon glyph="GitHub" title="View on GitHub" />);
    expect(
      screen.getByRole("img", { name: "View on GitHub" }),
    ).toBeInTheDocument();
  });

  it("hides decorative icons", () => {
    render(
      <Icon data-testid="decorative" glyph="GitHub" role="presentation" />,
    );
    expect(screen.getByTestId("decorative")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
