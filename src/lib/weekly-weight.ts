import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns";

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

type WeightGoal = { start_weight_kg: number | string; target_weight_kg: number | string; target_date: string };

/** Progress from the starting weight towards the target, clamped between 0 and 100 %. */
export function weightGoalProgress(goal: WeightGoal | null | undefined, current: number | null, today: Date) {
  if (!goal || current === null) return null;
  const start = Number(goal.start_weight_kg);
  const target = Number(goal.target_weight_kg);
  const totalToLose = start - target;
  const lostSoFar = start - current;
  const pct = totalToLose !== 0 ? Math.max(0, Math.min(100, (lostSoFar / totalToLose) * 100)) : 0;
  return { start, target, current, lostSoFar, totalToLose, pct, remaining: current - target, daysLeft: differenceInCalendarDays(parseISO(goal.target_date), today) };
}
