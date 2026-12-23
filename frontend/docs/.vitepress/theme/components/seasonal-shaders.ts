// Hidden seasonal shaders: date-triggered only, never picker-selectable.
// Dates use the visitor's local calendar day, matching how the occasions
// are experienced locally rather than in UTC. Coverage: Singapore, China,
// the US and Indonesia, on top of the original snow/birthday/Easter/CNY.

export const SEASONAL_SHADER_IDS = [
  "snow",
  "fireworks",
  "easter",
  "coins",
  "eid",
  "deepavali",
  "vesak",
  "nyepi",
  "sg-national",
  "id-independence",
  "us-independence",
  "mid-autumn",
  "dragon-boat",
  "qingming",
  "kartini",
  "valentine",
  "halloween",
  "thanksgiving",
] as const;
export type SeasonalShaderId = (typeof SEASONAL_SHADER_IDS)[number];

export const SEASONAL_SHADERS: Record<SeasonalShaderId, { label: string; icon: string }> = {
  snow: { label: "Snowfall", icon: "❄" },
  fireworks: { label: "Fireworks", icon: "✺" },
  easter: { label: "Easter", icon: "✝" },
  coins: { label: "Prosperity", icon: "◎" },
  eid: { label: "Eid", icon: "☪" },
  deepavali: { label: "Deepavali", icon: "✦" },
  vesak: { label: "Vesak", icon: "❀" },
  nyepi: { label: "Nyepi", icon: "☾" },
  "sg-national": { label: "National Day", icon: "★" },
  "id-independence": { label: "Merdeka", icon: "⚑" },
  "us-independence": { label: "Independence Day", icon: "✷" },
  "mid-autumn": { label: "Mid-Autumn", icon: "☽" },
  "dragon-boat": { label: "Dragon Boat", icon: "≈" },
  qingming: { label: "Qingming", icon: "❧" },
  kartini: { label: "Kartini Day", icon: "✿" },
  valentine: { label: "Valentine", icon: "♥" },
  halloween: { label: "Halloween", icon: "☠" },
  thanksgiving: { label: "Thanksgiving", icon: "🍂" },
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

// Movable-feast tables, 2026-2035. A table beats calendar arithmetic:
// sighting and regional conventions shift these by a day (or, for Vesak
// in leap-lunar years, by a month between Singapore and Indonesia), so
// windows below deliberately span the published variants instead of
// pretending one computed date is universal. Beyond 2035 these return
// no match and the shader simply does not trigger; renew before 2036.
// Sources checked Dec 2026: SG MOM gazetted 2026-2027 lists, Indonesia
// SKB 2027 decree, Hong Kong Observatory conversion tables (Chinese
// festivals), Umm al-Qura tables (Eid; SG/ID gazetted dates ran one day
// later in 2026-2027, hence the two-day window), Drik Panchang /
// timeanddate (Deepavali, SG often the day before Diwali, hence the
// three-day window), Balinese Saka calendars (Nyepi; 2029 is a
// close call in some listings, 15 Mar is the majority date).
type MonthDay = [month: number, day: number];
type DateTable = Record<number, MonthDay[]>;

// Eid al-Fitr (Hari Raya Puasa / Idul Fitri), Umm al-Qura date.
// 2033 has two Eids in one Gregorian year.
const EID_FITR: DateTable = {
  2026: [[3, 20]],
  2027: [[3, 9]],
  2028: [[2, 26]],
  2029: [[2, 14]],
  2030: [[2, 4]],
  2031: [[1, 24]],
  2032: [[1, 14]],
  2033: [
    [1, 3],
    [12, 23],
  ],
  2034: [[12, 12]],
  2035: [[12, 1]],
};
// Eid al-Adha (Hari Raya Haji / Idul Adha), Umm al-Qura date.
const EID_ADHA: DateTable = {
  2026: [[5, 27]],
  2027: [[5, 16]],
  2028: [[5, 5]],
  2029: [[4, 24]],
  2030: [[4, 13]],
  2031: [[4, 2]],
  2032: [[3, 22]],
  2033: [[3, 12]],
  2034: [[3, 1]],
  2035: [[2, 19]],
};
// Diwali main day; Singapore Deepavali is this day or the day before.
const DEEPAVALI: DateTable = {
  2026: [[11, 8]],
  2027: [[10, 29]],
  2028: [[10, 17]],
  2029: [[11, 5]],
  2030: [[10, 26]],
  2031: [[11, 14]],
  2032: [[11, 2]],
  2033: [[10, 22]],
  2034: [[11, 10]],
  2035: [[10, 30]],
};
// Vesak (SG) / Waisak (ID): earliest published variant per year, with
// the other country's date added where leap-lunar years split them
// (2031, 2032, 2034). Window covers the following day too.
const VESAK: DateTable = {
  2026: [[5, 31]],
  2027: [[5, 20]],
  2028: [[5, 8]],
  2029: [[5, 27]],
  2030: [[5, 16]],
  2031: [
    [5, 7],
    [6, 4],
  ],
  2032: [
    [5, 23],
    [5, 25],
  ],
  2033: [[5, 13]],
  2034: [
    [5, 3],
    [6, 1],
  ],
  2035: [[5, 21]],
};
// Nyepi, Balinese Day of Silence: the day itself only, kept still.
const NYEPI: DateTable = {
  2026: [[3, 19]],
  2027: [[3, 8]],
  2028: [[3, 26]],
  2029: [[3, 15]],
  2030: [[3, 5]],
  2031: [[3, 24]],
  2032: [[3, 12]],
  2033: [[3, 31]],
  2034: [[3, 20]],
  2035: [[3, 10]],
};
// Chinese festivals, Hong Kong Observatory tables.
const QINGMING: DateTable = {
  2026: [[4, 5]],
  2027: [[4, 5]],
  2028: [[4, 4]],
  2029: [[4, 4]],
  2030: [[4, 5]],
  2031: [[4, 5]],
  2032: [[4, 4]],
  2033: [[4, 4]],
  2034: [[4, 5]],
  2035: [[4, 5]],
};
const DRAGON_BOAT: DateTable = {
  2026: [[6, 19]],
  2027: [[6, 9]],
  2028: [[5, 28]],
  2029: [[6, 16]],
  2030: [[6, 5]],
  2031: [[6, 24]],
  2032: [[6, 12]],
  2033: [[6, 1]],
  2034: [[6, 20]],
  2035: [[6, 10]],
};
const MID_AUTUMN: DateTable = {
  2026: [[9, 25]],
  2027: [[9, 15]],
  2028: [[10, 3]],
  2029: [[9, 22]],
  2030: [[9, 12]],
  2031: [[10, 1]],
  2032: [[9, 19]],
  2033: [[9, 8]],
  2034: [[9, 27]],
  2035: [[9, 16]],
};

function inTableWindow(table: DateTable, date: Date, before: number, after: number): boolean {
  const entries = table[date.getFullYear()];
  if (!entries) return false;
  const today = dayNumber(date);
  return entries.some(([month, day]) => {
    const target = dayNumber(new Date(date.getFullYear(), month - 1, day));
    return today >= target - before && today <= target + after;
  });
}

/** US Thanksgiving: fourth Thursday of November. */
export function thanksgiving(year: number): Date {
  const nov1 = new Date(year, 10, 1);
  const firstThursday = 1 + ((4 - nov1.getDay() + 7) % 7);
  return new Date(year, 10, firstThursday + 21);
}

/**
 * Seasonal shader for a local date, or null outside every window.
 * Deterministic priority when windows collide: New Year fireworks
 * (31 Dec-1 Jan, overriding the snow window), snow (24-30 Dec),
 * birthday fireworks (31 Aug), major religious festivals (Easter,
 * CNY, Eid, Deepavali, Vesak, Nyepi), national days (SG 9 Aug,
 * Indonesia 17 Aug, US 4 Jul), then cultural observances (Mid-Autumn,
 * Dragon Boat, Qingming, Kartini 21 Apr, Valentine 14 Feb,
 * Halloween 31 Oct, US Thanksgiving). Fixed dates are single-day;
 * movable windows are documented at their tables above.
 */
export function seasonalShaderForDate(date: Date): SeasonalShaderId | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const today = dayNumber(date);

  if ((month === 12 && day === 31) || (month === 1 && day === 1)) return "fireworks";
  if (month === 12 && day >= 24) return "snow";
  if (month === 8 && day === 31) return "fireworks";

  const easter = dayNumber(easterSunday(date.getFullYear()));
  if (today >= easter - 2 && today <= easter + 1) return "easter";

  const cny = chineseNewYear(date.getFullYear());
  if (cny) {
    const cnyDay = dayNumber(cny);
    if (today >= cnyDay - 1 && today <= cnyDay + 1) return "coins";
  }

  // Two-day Eid window covers Umm al-Qura and SG/ID gazetted dates.
  if (inTableWindow(EID_FITR, date, 0, 1) || inTableWindow(EID_ADHA, date, 0, 1)) return "eid";
  // Eve through next day: SG Deepavali, Diwali and regional
  // variants split across these three days in different years.
  if (inTableWindow(DEEPAVALI, date, 1, 1)) return "deepavali";
  if (inTableWindow(VESAK, date, 0, 1)) return "vesak";
  if (inTableWindow(NYEPI, date, 0, 0)) return "nyepi";

  if (month === 8 && day === 9) return "sg-national";
  if (month === 8 && day === 17) return "id-independence";
  if (month === 7 && day === 4) return "us-independence";

  if (inTableWindow(MID_AUTUMN, date, 0, 0)) return "mid-autumn";
  if (inTableWindow(DRAGON_BOAT, date, 0, 0)) return "dragon-boat";
  if (inTableWindow(QINGMING, date, 0, 0)) return "qingming";
  if (month === 4 && day === 21) return "kartini";
  if (month === 2 && day === 14) return "valentine";
  if (month === 10 && day === 31) return "halloween";
  if (today === dayNumber(thanksgiving(date.getFullYear()))) return "thanksgiving";

  return null;
}
