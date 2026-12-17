import { getSeasonalLogoName } from "./SeasonalLogo";

describe("getSeasonalLogoName", () => {
  it("returns the pride logo throughout June", () => {
    expect(getSeasonalLogoName(new Date(2026, 5, 1))).toBe("pride");
    expect(getSeasonalLogoName(new Date(2026, 5, 30))).toBe("pride");
  });

  it("handles the winter period that wraps the new year", () => {
    expect(getSeasonalLogoName(new Date(2026, 11, 15))).toBe("winter");
    expect(getSeasonalLogoName(new Date(2027, 0, 5))).toBe("winter");
  });

  it("returns the default logo outside of any period", () => {
    expect(getSeasonalLogoName(new Date(2026, 7, 15))).toBe("evergreen");
  });
});
