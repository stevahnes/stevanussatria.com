import { describe, expect, it } from "vitest";
import { singaporeDateString, visibleFlights } from "../flight-visibility";

const flights = [
  { date: "2026-12-28", flightNumber: "PAST" },
  { date: "2026-12-29", flightNumber: "TODAY" },
  { date: "2027-01-01", flightNumber: "TW162" },
  { date: "2027-01-23", flightNumber: "UA2192" },
];

describe("flight visibility", () => {
  it("uses the Singapore calendar date, not UTC or the visitor timezone", () => {
    // 2026-12-28 16:30 UTC is already 2026-12-29 00:30 in Singapore.
    expect(singaporeDateString(new Date("2026-12-28T16:30:00Z"))).toBe("2026-12-29");
    // 2026-12-29 15:59 UTC is still 2026-12-29 23:59 in Singapore.
    expect(singaporeDateString(new Date("2026-12-29T15:59:00Z"))).toBe("2026-12-29");
  });

  it("hides future flights and shows past and same-day flights", () => {
    const visible = visibleFlights(flights, new Date("2026-12-29T02:00:00Z"));
    expect(visible.map(flight => flight.flightNumber)).toEqual(["PAST", "TODAY"]);
  });

  it("reveals a flight on its date in Singapore", () => {
    const visible = visibleFlights(
      flights,
      new Date("2026-12-31T16:00:00Z"), // 2027-01-01 00:00 SGT
    );
    expect(visible.map(flight => flight.flightNumber)).toContain("TW162");
    expect(visible.map(flight => flight.flightNumber)).not.toContain("UA2192");
  });
});
