import { describe, it, expect } from "vitest";
import {
  SEASONAL_SHADER_IDS,
  easterSunday,
  isSeasonalShaderId,
  seasonalShaderForDate,
  chineseNewYear,
  thanksgiving,
} from "../seasonal-shaders";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

describe("seasonalShaderForDate", () => {
  it("snow 24-30 Dec, then New Year fireworks override through 1 Jan", () => {
    expect(seasonalShaderForDate(d(2026, 12, 23))).toBeNull();
    expect(seasonalShaderForDate(d(2026, 12, 24))).toBe("snow");
    expect(seasonalShaderForDate(d(2026, 12, 25))).toBe("snow");
    expect(seasonalShaderForDate(d(2026, 12, 30))).toBe("snow");
    expect(seasonalShaderForDate(d(2026, 12, 31))).toBe("fireworks");
    expect(seasonalShaderForDate(d(2027, 1, 1))).toBe("fireworks");
    expect(seasonalShaderForDate(d(2027, 1, 2))).toBeNull();
  });

  it("birthday fireworks on 31 Aug", () => {
    expect(seasonalShaderForDate(d(2026, 8, 30))).toBeNull();
    expect(seasonalShaderForDate(d(2026, 8, 31))).toBe("fireworks");
    expect(seasonalShaderForDate(d(2026, 9, 1))).toBeNull();
  });

  it("easter from Good Friday through Easter Monday", () => {
    // Easter Sunday 2026 is 5 April; 2027 is 28 March.
    expect(seasonalShaderForDate(d(2026, 4, 2))).toBeNull();
    expect(seasonalShaderForDate(d(2026, 4, 3))).toBe("easter"); // Good Friday
    expect(seasonalShaderForDate(d(2026, 4, 4))).toBe("easter");
    expect(seasonalShaderForDate(d(2026, 4, 5))).toBe("easter"); // Easter Sunday
    expect(seasonalShaderForDate(d(2026, 4, 6))).toBe("easter"); // Easter Monday
    expect(seasonalShaderForDate(d(2026, 4, 7))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 3, 26))).toBe("easter");
    expect(seasonalShaderForDate(d(2027, 3, 29))).toBe("easter");
    expect(seasonalShaderForDate(d(2027, 3, 30))).toBeNull();
  });

  it("coins from Chinese New Year Eve through Day 2", () => {
    // CNY 2027 is 6 Feb; CNY 2028 is 26 Jan.
    expect(seasonalShaderForDate(d(2027, 2, 4))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 2, 5))).toBe("coins"); // Eve
    expect(seasonalShaderForDate(d(2027, 2, 6))).toBe("coins"); // Day 1
    expect(seasonalShaderForDate(d(2027, 2, 7))).toBe("coins"); // Day 2
    expect(seasonalShaderForDate(d(2027, 2, 8))).toBeNull();
    expect(seasonalShaderForDate(d(2028, 1, 25))).toBe("coins");
    expect(seasonalShaderForDate(d(2028, 1, 27))).toBe("coins");
    expect(seasonalShaderForDate(d(2028, 1, 28))).toBeNull();
  });

  it("null on ordinary days", () => {
    expect(seasonalShaderForDate(d(2026, 12, 22))).toBeNull();
    expect(seasonalShaderForDate(d(2026, 6, 15))).toBeNull();
  });
});

describe("easterSunday computus", () => {
  it.each([
    [2024, 3, 31],
    [2025, 4, 20],
    [2026, 4, 5],
    [2027, 3, 28],
    [2030, 4, 21],
  ])("Easter %i is %i/%i", (year, month, day) => {
    const easter = easterSunday(year);
    expect(easter.getMonth() + 1).toBe(month);
    expect(easter.getDate()).toBe(day);
    expect(easter.getDay()).toBe(0); // Sunday
  });
});

describe("chineseNewYear table", () => {
  it.each([
    [2026, 2, 17],
    [2027, 2, 6],
    [2031, 1, 23],
    [2034, 2, 19],
    [2045, 2, 17],
  ])("CNY %i is %i/%i", (year, month, day) => {
    const cny = chineseNewYear(year);
    expect(cny?.getMonth()! + 1).toBe(month);
    expect(cny?.getDate()).toBe(day);
  });

  it("returns null beyond the table instead of guessing", () => {
    expect(chineseNewYear(2046)).toBeNull();
    expect(seasonalShaderForDate(d(2046, 2, 6))).toBeNull();
  });

  it("table expiry is explicit: last covered year is 2045, renew before 2046", () => {
    expect(chineseNewYear(2045)).not.toBeNull();
    expect(chineseNewYear(2046)).toBeNull();
  });
});

describe("seasonal ids", () => {
  it("are exactly the hidden seasonal set, never picker ids", () => {
    expect([...SEASONAL_SHADER_IDS]).toEqual([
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
    ]);
    expect(isSeasonalShaderId("nyepi")).toBe(true);
    expect(isSeasonalShaderId("aurora")).toBe(false);
  });
});
describe("expanded SG/CN/US/ID seasonal set", () => {
  it.each([
    // Fixed dates, single day.
    [2027, 2, 14, "valentine"],
    [2027, 4, 21, "kartini"],
    [2027, 7, 4, "us-independence"],
    [2027, 8, 9, "sg-national"],
    [2027, 8, 17, "id-independence"],
    [2027, 10, 31, "halloween"],
    // Movable tables, 2027 anchors (SG MOM / ID SKB / HKO gazetted).
    [2027, 3, 9, "eid"], // Umm al-Qura Eid al-Fitr
    [2027, 3, 10, "eid"], // SG/ID gazetted Hari Raya Puasa / Idul Fitri
    [2027, 5, 16, "eid"], // Umm al-Qura Eid al-Adha
    [2027, 5, 17, "eid"], // SG/ID gazetted Hari Raya Haji / Idul Adha
    [2027, 10, 28, "deepavali"], // SG gazetted Deepavali
    [2027, 10, 29, "deepavali"], // Diwali main day
    [2027, 5, 20, "vesak"], // SG Vesak / ID Waisak
    [2027, 3, 8, "nyepi"], // ID SKB Nyepi
    [2027, 4, 5, "qingming"],
    [2027, 6, 9, "dragon-boat"],
    [2027, 9, 15, "mid-autumn"],
    [2027, 11, 25, "thanksgiving"], // fourth Thursday
  ])("%i-%i-%i is %s", (year, month, day, id) => {
    expect(seasonalShaderForDate(d(year, month, day))).toBe(id);
  });

  it("fixed dates do not bleed into neighbouring days", () => {
    expect(seasonalShaderForDate(d(2027, 2, 13))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 8, 10))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 8, 16))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 8, 18))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 10, 26))).toBeNull(); // before Deepavali window
  });

  it("Nyepi is the day itself only, and does not swallow Eid eve", () => {
    expect(seasonalShaderForDate(d(2027, 3, 7))).toBeNull();
    expect(seasonalShaderForDate(d(2027, 3, 8))).toBe("nyepi");
    expect(seasonalShaderForDate(d(2027, 3, 9))).toBe("eid");
  });

  it("2033 has two Eid al-Fitr windows", () => {
    expect(seasonalShaderForDate(d(2033, 1, 3))).toBe("eid");
    expect(seasonalShaderForDate(d(2033, 12, 23))).toBe("eid");
    // Snow outranks the second Eid window on 24 Dec.
    expect(seasonalShaderForDate(d(2033, 12, 24))).toBe("snow");
  });

  it("Vesak covers the SG/ID split in leap-lunar years", () => {
    expect(seasonalShaderForDate(d(2031, 5, 7))).toBe("vesak"); // ID Waisak
    expect(seasonalShaderForDate(d(2031, 6, 4))).toBe("vesak"); // SG Vesak
    expect(seasonalShaderForDate(d(2034, 5, 3))).toBe("vesak");
    expect(seasonalShaderForDate(d(2034, 6, 1))).toBe("vesak");
  });

  it("priority is deterministic on collisions", () => {
    // Easter Sunday 2026 is also Qingming: Easter wins.
    expect(seasonalShaderForDate(d(2026, 4, 5))).toBe("easter");
    // 14 Feb 2029 is CNY Day 2, Eid al-Fitr and Valentine's Day at
    // once: CNY coin rain wins by the documented priority.
    expect(seasonalShaderForDate(d(2029, 2, 14))).toBe("coins");
    // Deepavali window reaches Halloween 2035: Deepavali wins.
    expect(seasonalShaderForDate(d(2035, 10, 31))).toBe("deepavali");
    // New Year fireworks outrank the snow window on 31 Dec/1 Jan.
    expect(seasonalShaderForDate(d(2033, 12, 31))).toBe("fireworks");
    expect(seasonalShaderForDate(d(2034, 1, 1))).toBe("fireworks");
  });

  it("movable tables expire instead of guessing beyond 2035", () => {
    expect(seasonalShaderForDate(d(2036, 3, 8))).toBeNull(); // would-be Nyepi season
    expect(seasonalShaderForDate(d(2036, 9, 15))).toBeNull(); // would-be Mid-Autumn season
    // Fixed dates and rules keep working.
    expect(seasonalShaderForDate(d(2036, 8, 9))).toBe("sg-national");
    expect(seasonalShaderForDate(thanksgiving(2036))).toBe("thanksgiving");
  });

  it("thanksgiving is always the fourth Thursday of November", () => {
    for (const year of [2026, 2027, 2030, 2036]) {
      const day = thanksgiving(year);
      expect(day.getMonth()).toBe(10);
      expect(day.getDay()).toBe(4);
      expect(day.getDate()).toBeGreaterThanOrEqual(22);
      expect(day.getDate()).toBeLessThanOrEqual(28);
    }
    expect(thanksgiving(2026).getDate()).toBe(26);
  });
});
