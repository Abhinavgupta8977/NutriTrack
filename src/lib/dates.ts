// Day boundaries computed in UTC, matching the client convention of logging
// entries at UTC midnight of the day key — keeps results identical no matter
// what timezone the server runs in. Returns null for an unparseable date.
export const utcDayRange = (dateStr: string) => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
};
