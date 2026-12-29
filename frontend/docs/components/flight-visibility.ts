// Future flights stay in the dataset so they can be added ahead of time,
// but they only appear on the map (routes, airports and statistics) once
// their date arrives in Singapore. Flight dates in the dataset are the UTC
// calendar date of departure, matching the UTC times stored beside them.
export function singaporeDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Singapore",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function visibleFlights<T extends { date: string }>(
  flights: readonly T[],
  now: Date = new Date(),
): T[] {
  const today = singaporeDateString(now);
  return flights.filter(flight => flight.date <= today);
}
