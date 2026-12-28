/** Decimal year, e.g. 2026.5 for early July 2026. */
export function decimalYear(date: Date): number {
  const year = date.getFullYear();
  const start = new Date(year, 0, 1).getTime();
  return year + (date.getTime() - start) / (new Date(year + 1, 0, 1).getTime() - start);
}

/** ISO date without the time, e.g. 2026-12-28. */
export const formatDate = (date: Date) => date.toISOString().slice(0, 10);
