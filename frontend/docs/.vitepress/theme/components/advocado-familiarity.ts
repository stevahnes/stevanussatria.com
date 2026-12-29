// Advocado nudge familiarity, stored only in the visitor's localStorage.
// Repeat visitors who dismiss or already use Advocado should not be nudged
// every session. No IP, no server record, nothing leaves the device.

export const FAMILIARITY_KEY = "advocadoFamiliarity.v1";

const DAY_MS = 24 * 60 * 60 * 1000;

// Dismissal cooldowns escalate: 1st dismissal 7 days quiet, 2nd 30, 3rd+ 90.
export const DISMISSAL_COOLDOWN_DAYS = [7, 30, 90] as const;
// Someone who has actually chatted with Advocado already knows it exists,
// so discovery nudges stay quiet for 90 days after their last engagement.
export const ENGAGED_COOLDOWN_DAYS = 90;
// A nudge that was shown and simply ignored (session ended, no dismissal)
// also earns a rest, so ignoring it does not mean seeing it next visit.
export const IGNORED_COOLDOWN_DAYS = 14;

export interface AdvocadoFamiliarity {
  visits: number;
  lastVisitAt: number | null;
  nudgesShown: number;
  lastNudgeAt: number | null;
  dismissals: number;
  lastDismissedAt: number | null;
  engagedAt: number | null;
}

export const emptyFamiliarity = (): AdvocadoFamiliarity => ({
  visits: 0,
  lastVisitAt: null,
  nudgesShown: 0,
  lastNudgeAt: null,
  dismissals: 0,
  lastDismissedAt: null,
  engagedAt: null,
});

const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

const timestamp = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;

/** Parse a stored record; anything corrupt or foreign resets to empty. */
export const parseFamiliarity = (raw: string | null): AdvocadoFamiliarity => {
  if (!raw) return emptyFamiliarity();
  try {
    const parsed = JSON.parse(raw) as Partial<AdvocadoFamiliarity> | null;
    if (!parsed || typeof parsed !== "object") return emptyFamiliarity();
    return {
      visits: count(parsed.visits),
      lastVisitAt: timestamp(parsed.lastVisitAt),
      nudgesShown: count(parsed.nudgesShown),
      lastNudgeAt: timestamp(parsed.lastNudgeAt),
      dismissals: count(parsed.dismissals),
      lastDismissedAt: timestamp(parsed.lastDismissedAt),
      engagedAt: timestamp(parsed.engagedAt),
    };
  } catch {
    return emptyFamiliarity();
  }
};

type StorageLike = Pick<Storage, "getItem" | "setItem">;

/** Load familiarity; blocked storage (private mode, quotas) reads as empty. */
export const loadFamiliarity = (storage: StorageLike): AdvocadoFamiliarity => {
  try {
    return parseFamiliarity(storage.getItem(FAMILIARITY_KEY));
  } catch {
    return emptyFamiliarity();
  }
};

/** Persist familiarity; blocked storage is ignored, never throws. */
export const saveFamiliarity = (storage: StorageLike, record: AdvocadoFamiliarity): void => {
  try {
    storage.setItem(FAMILIARITY_KEY, JSON.stringify(record));
  } catch {
    /* storage blocked: session-only behaviour still applies */
  }
};

/** When the current cooldown ends, or null if a nudge may show now. */
export const nudgeCooldownUntil = (record: AdvocadoFamiliarity): number | null => {
  const candidates: number[] = [];
  if (record.dismissals > 0 && record.lastDismissedAt !== null) {
    const days =
      DISMISSAL_COOLDOWN_DAYS[Math.min(record.dismissals, DISMISSAL_COOLDOWN_DAYS.length) - 1];
    candidates.push(record.lastDismissedAt + days * DAY_MS);
  }
  if (record.engagedAt !== null) {
    candidates.push(record.engagedAt + ENGAGED_COOLDOWN_DAYS * DAY_MS);
  }
  // Ignored-nudge rest only applies when the last nudge was neither
  // dismissed nor accepted (both record their own, longer cooldowns).
  if (
    record.lastNudgeAt !== null &&
    (record.lastDismissedAt === null || record.lastNudgeAt > record.lastDismissedAt) &&
    (record.engagedAt === null || record.lastNudgeAt > record.engagedAt)
  ) {
    candidates.push(record.lastNudgeAt + IGNORED_COOLDOWN_DAYS * DAY_MS);
  }
  return candidates.length > 0 ? Math.max(...candidates) : null;
};

export const isNudgeCoolingDown = (record: AdvocadoFamiliarity, now: number): boolean => {
  const until = nudgeCooldownUntil(record);
  return until !== null && now < until;
};

export const recordVisit = (record: AdvocadoFamiliarity, now: number): AdvocadoFamiliarity => ({
  ...record,
  visits: record.visits + 1,
  lastVisitAt: now,
});

export const recordNudgeShown = (
  record: AdvocadoFamiliarity,
  now: number,
): AdvocadoFamiliarity => ({
  ...record,
  nudgesShown: record.nudgesShown + 1,
  lastNudgeAt: now,
});

export const recordDismissal = (record: AdvocadoFamiliarity, now: number): AdvocadoFamiliarity => ({
  ...record,
  dismissals: record.dismissals + 1,
  lastDismissedAt: now,
});

export const recordEngagement = (
  record: AdvocadoFamiliarity,
  now: number,
): AdvocadoFamiliarity => ({
  ...record,
  engagedAt: now,
});
