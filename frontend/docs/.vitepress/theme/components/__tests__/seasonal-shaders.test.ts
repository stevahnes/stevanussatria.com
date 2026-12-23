import { describe, it, expect } from "vitest";
import {
  SEASONAL_SHADER_IDS,
  easterSunday,
  isSeasonalShaderId,
  seasonalShaderForDate,
  chineseNewYear,
} from "../seasonal-shaders";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

describe("seasonalShaderForDate", () => {
  it("snow from 24 Dec through 1 Jan inclusive, across the year boundary", () => {
    expect(seasonalShaderForDate(d(2026, 12, 23))).toBeNull();
    expect(seasonalShaderForDate(d(2026, 12, 24))).toBe("snow");
    expect(seasonalShaderForDate(d(2026, 12, 25))).toBe("snow");
    expect(seasonalShaderForDate(d(2026, 12, 31))).toBe("snow");
    expect(seasonalShaderForDate(d(2027, 1, 1))).toBe("snow");
    expect(seasonalShaderForDate(d(2027, 1, 2))).toBeNull();
  });

  it("fireworks only on 31 Aug", () => {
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
  it("are exactly snow, fireworks, easter and coins", () => {
    expect([...SEASONAL_SHADER_IDS]).toEqual(["snow", "fireworks", "easter", "coins"]);
    expect(isSeasonalShaderId("snow")).toBe(true);
    expect(isSeasonalShaderId("aurora")).toBe(false);
  });
});
