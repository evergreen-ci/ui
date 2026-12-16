import {
  AnimatedIcon,
  EvergreenLogo,
  FallLogo,
  PrideLogo,
  WinterLogo,
} from "@evg-ui/lib/components/Icon";

type LogoName = "evergreen" | "fall" | "pride" | "winter";

const Logos = {
  evergreen: { Component: EvergreenLogo, size: 36 },
  fall: { Component: FallLogo, size: 60 },
  pride: { Component: PrideLogo, size: 60 },
  winter: { Component: WinterLogo, size: 50 },
} as const satisfies Record<
  LogoName,
  { Component: typeof EvergreenLogo; size: number }
>;

interface MonthDay {
  month: number;
  day: number;
}

interface LogoPeriod {
  logo: LogoName;
  start: MonthDay;
  end: MonthDay;
}

/**
 * Dates not covered by a period fall back to the default Evergreen logo.
 * Periods can't span different years so winter is split into two entries.
 */
const LOGO_PERIODS: LogoPeriod[] = [
  { logo: "winter", start: { month: 1, day: 1 }, end: { month: 2, day: 22 } },
  { logo: "pride", start: { month: 6, day: 1 }, end: { month: 7, day: 31 } },
  { logo: "fall", start: { month: 9, day: 22 }, end: { month: 11, day: 30 } },
  { logo: "winter", start: { month: 12, day: 1 }, end: { month: 12, day: 31 } },
];

const getDateInYear = (year: number, { day, month }: MonthDay) =>
  new Date(year, month - 1, day);

export const getSeasonalLogoName = (now: Date = new Date()): LogoName => {
  const year = now.getFullYear();
  const today = getDateInYear(year, {
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const match = LOGO_PERIODS.find(
    ({ end, start }) =>
      today >= getDateInYear(year, start) && today <= getDateInYear(year, end),
  );
  return match ? match.logo : "evergreen";
};

export const SeasonalLogo: React.FC = () => {
  const { Component, size } = Logos[getSeasonalLogoName()];
  return <AnimatedIcon icon={Component} size={size} />;
};
