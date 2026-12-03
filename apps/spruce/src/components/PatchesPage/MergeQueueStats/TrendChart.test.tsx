import { render, screen } from "@evg-ui/lib/test_utils";
import { TrendChart } from "./TrendChart";

vi.mock("react-google-charts", () => ({
  default: ({ data }: { data: unknown[][] }) => (
    <pre data-testid="trend-chart">{JSON.stringify(data)}</pre>
  ),
}));

describe("TrendChart", () => {
  it("charts each period oldest first", () => {
    render(
      <TrendChart
        days={[
          { succeeded: 4, failed: 0, invalidatedByUpstream: 0 },
          { succeeded: 5, failed: 1, invalidatedByUpstream: 0 },
          { succeeded: 6, failed: 1, invalidatedByUpstream: 2 },
        ]}
      />,
    );
    const rows = JSON.parse(screen.getByTestId("trend-chart").textContent!);
    expect(rows).toStrictEqual([
      ["Period", "Succeeded", "Failed", "Invalidated by upstream"],
      ["2 days ago", 4, 0, 0],
      ["1 day ago", 5, 1, 0],
      ["Last 24h", 6, 1, 2],
    ]);
  });
});
