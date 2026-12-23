// Hidden seasonal shaders: date-triggered only, never picker-selectable.
// Dates use the visitor's local calendar day, matching how the occasions
// are experienced locally rather than in UTC.

export const SEASONAL_SHADER_IDS = ["snow", "fireworks", "easter", "coins"] as const;
export type SeasonalShaderId = (typeof SEASONAL_SHADER_IDS)[number];

export const SEASONAL_SHADERS: Record<SeasonalShaderId, { label: string; icon: string }> = {
  snow: { label: "Snowfall", icon: "❄" },
  fireworks: { label: "Fireworks", icon: "✺" },
  easter: { label: "Easter", icon: "✝" },
  coins: { label: "Prosperity", icon: "◎" },
};

export function isSeasonalShaderId(id: string): id is SeasonalShaderId {
  return (SEASONAL_SHADER_IDS as readonly string[]).includes(id);
}

/**
 * Western (Gregorian) Easter Sunday via the Anonymous Gregorian computus.
 * Returns a local Date at midnight for the given year.
 */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function dayNumber(date: Date): number {
  // Whole local days since epoch, immune to DST hour shifts.
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

// Chinese New Year (first day of the first lunar month), verified against
// published Hong Kong Observatory conversion tables. A table beats Intl's
// chinese calendar here: ICU reports 7 Feb 2027 as lunar 1/1, a day late
// versus the Observatory (new moon 23:56 Beijing time on 6 Feb).
// Covers 2026-2045 (2027-2040 verified); renew before 2046 if the site
// is still standing. Beyond the table chineseNewYear returns null and
// the coin rain simply does not trigger, never a guessed date.
const CHINESE_NEW_YEAR: Record<number, [month: number, day: number]> = {
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
  2036: [1, 28],
  2037: [2, 15],
  2038: [2, 4],
  2039: [1, 24],
  2040: [2, 12],
  2041: [2, 1],
  2042: [1, 22],
  2043: [2, 10],
  2044: [1, 30],
  2045: [2, 17],
};

export function chineseNewYear(year: number): Date | null {
  const entry = CHINESE_NEW_YEAR[year];
  return entry ? new Date(year, entry[0] - 1, entry[1]) : null;
}

/**
 * Seasonal priority for a local date, or null outside every window.
 * Snow wins first (24 Dec to 1 Jan inclusive, across the year boundary),
 * then birthday fireworks (31 Aug), then Easter (Good Friday through
 * Easter Monday inclusive), then Chinese New Year coin rain (Eve through
 * Day 2 inclusive). The windows cannot overlap today; the order
 * keeps the result deterministic if they ever do.
 */
export function seasonalShaderForDate(date: Date): SeasonalShaderId | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if ((month === 12 && day >= 24) || (month === 1 && day === 1)) return "snow";
  if (month === 8 && day === 31) return "fireworks";

  const easter = dayNumber(easterSunday(date.getFullYear()));
  const today = dayNumber(date);
  if (today >= easter - 2 && today <= easter + 1) return "easter";

  const cny = chineseNewYear(date.getFullYear());
  if (cny) {
    const cnyDay = dayNumber(cny);
    if (today >= cnyDay - 1 && today <= cnyDay + 1) return "coins";
  }

  return null;
}
