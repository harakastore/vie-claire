import { addDays, format, startOfWeek } from "date-fns";

export type WeightLog = { log_date: string; weight_kg: number | string };
export type WeeklyWeightRow = { monday: string; weight: number | null; delta: number | null };

/** The Monday (yyyy-MM-dd) of the week that contains the given day. */
export const mondayOf = (day: Date) => format(startOfWeek(day, { weekStartsOn: 1 }), "yyyy-MM-dd");

/** One row per Monday, newest first; delta compares with the previous Monday that has a weight. */
export function weeklyWeightRows(today: Date, weeks: number, logs: WeightLog[]): WeeklyWeightRow[] {
  const byDate = new Map(logs.map((l) => [l.log_date, Number(l.weight_kg)]));
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const rows = Array.from({ length: weeks }, (_, i) => {
    const monday = format(addDays(start, -7 * i), "yyyy-MM-dd");
    return { monday, weight: byDate.has(monday) ? byDate.get(monday)! : null, delta: null as number | null };
  });
  rows.forEach((row, i) => {
    if (row.weight === null) return;
    const previous = rows.slice(i + 1).find((r) => r.weight !== null);
    if (previous) row.delta = Math.round((row.weight - previous.weight!) * 10) / 10;
  });
  return rows;
}
