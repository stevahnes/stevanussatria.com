import { describe, it, expect } from "vitest";
import {
  FAMILIARITY_KEY,
  emptyFamiliarity,
  parseFamiliarity,
  loadFamiliarity,
  saveFamiliarity,
  nudgeCooldownUntil,
  isNudgeCoolingDown,
  recordVisit,
  recordNudgeShown,
  recordDismissal,
  recordEngagement,
  type AdvocadoFamiliarity,
} from "../advocado-familiarity";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 29, 12, 0, 0);

const record = (patch: Partial<AdvocadoFamiliarity>): AdvocadoFamiliarity => ({
  ...emptyFamiliarity(),
  ...patch,
});

describe("advocado familiarity", () => {
  it("first visit: empty record never cools down", () => {
    expect(isNudgeCoolingDown(emptyFamiliarity(), NOW)).toBe(false);
    expect(nudgeCooldownUntil(emptyFamiliarity())).toBeNull();
    const visited = recordVisit(emptyFamiliarity(), NOW);
    expect(visited.visits).toBe(1);
    expect(visited.lastVisitAt).toBe(NOW);
    expect(isNudgeCoolingDown(visited, NOW)).toBe(false);
  });

  it("dismissal cooldowns escalate 7, 30, then 90 days", () => {
    const once = recordDismissal(emptyFamiliarity(), NOW);
    expect(once.dismissals).toBe(1);
    expect(isNudgeCoolingDown(once, NOW + 6 * DAY)).toBe(true);
    expect(isNudgeCoolingDown(once, NOW + 7 * DAY)).toBe(false);

    const twice = recordDismissal(once, NOW + 7 * DAY);
    expect(isNudgeCoolingDown(twice, NOW + 7 * DAY + 29 * DAY)).toBe(true);
    expect(isNudgeCoolingDown(twice, NOW + 7 * DAY + 30 * DAY)).toBe(false);

    const thrice = recordDismissal(twice, NOW + 37 * DAY);
    expect(isNudgeCoolingDown(thrice, NOW + 37 * DAY + 89 * DAY)).toBe(true);
    expect(isNudgeCoolingDown(thrice, NOW + 37 * DAY + 90 * DAY)).toBe(false);

    // Fourth and later dismissals stay at the 90 day ceiling.
    const fourth = recordDismissal(thrice, NOW + 127 * DAY);
    expect(nudgeCooldownUntil(fourth)).toBe(NOW + 127 * DAY + 90 * DAY);
  });

  it("cooldown expiry is exact: at the boundary a nudge may show again", () => {
    const dismissed = record({ dismissals: 1, lastDismissedAt: NOW });
    expect(isNudgeCoolingDown(dismissed, NOW + 7 * DAY - 1)).toBe(true);
    expect(isNudgeCoolingDown(dismissed, NOW + 7 * DAY)).toBe(false);
  });

  it("engaged visitors stay quiet for 90 days after last engagement", () => {
    const engaged = recordEngagement(emptyFamiliarity(), NOW);
    expect(engaged.engagedAt).toBe(NOW);
    expect(isNudgeCoolingDown(engaged, NOW + 30 * DAY)).toBe(true);
    expect(isNudgeCoolingDown(engaged, NOW + 89 * DAY)).toBe(true);
    expect(isNudgeCoolingDown(engaged, NOW + 90 * DAY)).toBe(false);
  });

  it("an ignored nudge earns a 14 day rest, dismissal overrides it", () => {
    const shown = recordNudgeShown(emptyFamiliarity(), NOW);
    expect(shown.nudgesShown).toBe(1);
    expect(isNudgeCoolingDown(shown, NOW + 13 * DAY)).toBe(true);
    expect(isNudgeCoolingDown(shown, NOW + 14 * DAY)).toBe(false);

    // Dismissing that nudge replaces the ignored rest with the (shorter,
    // first-dismissal) 7 day cooldown from the dismissal moment.
    const dismissed = recordDismissal(shown, NOW + DAY);
    expect(nudgeCooldownUntil(dismissed)).toBe(NOW + DAY + 7 * DAY);
  });

  it("accepting a nudge counts as engagement, not dismissal", () => {
    const shown = recordNudgeShown(emptyFamiliarity(), NOW);
    const accepted = recordEngagement(shown, NOW + 1000);
    expect(accepted.dismissals).toBe(0);
    expect(nudgeCooldownUntil(accepted)).toBe(NOW + 1000 + 90 * DAY);
  });

  it("corrupt or foreign stored data resets to an empty record", () => {
    expect(parseFamiliarity(null)).toEqual(emptyFamiliarity());
    expect(parseFamiliarity("not json {")).toEqual(emptyFamiliarity());
    expect(parseFamiliarity('"a string"')).toEqual(emptyFamiliarity());
    expect(parseFamiliarity("42")).toEqual(emptyFamiliarity());
    expect(
      parseFamiliarity(
        JSON.stringify({ visits: -3, dismissals: "many", lastDismissedAt: "yesterday" }),
      ),
    ).toEqual(emptyFamiliarity());
    // Partial records keep the valid fields, drop the rest.
    expect(parseFamiliarity(JSON.stringify({ visits: 4, engagedAt: NOW }))).toEqual(
      record({ visits: 4, engagedAt: NOW }),
    );
  });

  it("blocked storage never throws and reads as empty", () => {
    const blocked = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(loadFamiliarity(blocked)).toEqual(emptyFamiliarity());
    expect(() => saveFamiliarity(blocked, emptyFamiliarity())).not.toThrow();
  });

  it("round-trips through storage under the versioned key", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };
    const saved = recordDismissal(recordVisit(emptyFamiliarity(), NOW), NOW);
    saveFamiliarity(storage, saved);
    expect(store.has(FAMILIARITY_KEY)).toBe(true);
    expect(loadFamiliarity(storage)).toEqual(saved);
  });
});
