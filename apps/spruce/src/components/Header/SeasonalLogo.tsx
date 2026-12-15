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
  winter: { Component: WinterLogo, size: 46 },
} as const satisfies Record<
  LogoName,
  { Component: typeof EvergreenLogo; size: number }
>;

interface LogoPeriod {
  logo: LogoName;
  start: { month: number; day: number };
  end: { month: number; day: number };
}

// Dates not covered by a period fall back to the default Evergreen logo.
const LOGO_PERIODS: LogoPeriod[] = [
  { logo: "winter", start: { month: 12, day: 1 }, end: { month: 2, day: 22 } },
  { logo: "pride", start: { month: 6, day: 1 }, end: { month: 7, day: 31 } },
  { logo: "fall", start: { month: 9, day: 22 }, end: { month: 11, day: 30 } },
];

const toMonthDayNumber = (month: number, day: number) => month * 100 + day;

export const getSeasonalLogoName = (date: Date = new Date()): LogoName => {
  const today = toMonthDayNumber(date.getMonth() + 1, date.getDate());
  const match = LOGO_PERIODS.find(({ end, start }) => {
    const startNumber = toMonthDayNumber(start.month, start.day);
    const endNumber = toMonthDayNumber(end.month, end.day);
    return startNumber <= endNumber
      ? today >= startNumber && today <= endNumber
      : today >= startNumber || today <= endNumber;
  });
  return match ? match.logo : "evergreen";
};

export const SeasonalLogo: React.FC = () => {
  const { Component, size } = Logos[getSeasonalLogoName()];
  return <AnimatedIcon icon={Component} size={size} />;
};
