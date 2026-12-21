import { addDays, format, startOfWeek } from "date-fns";
import type { Goal2027Node, Goal2027Section } from "@/lib/goals-2027";

export type SundayEntry = { id: string; text: string; section: string; depth: number; advanced: boolean };
export type SundayReview = { sunday: string; goal_year: number; reviewed: boolean; entries: SundayEntry[] };
export type SundayStats = { weeks: { sunday: string; advanced: number; total: number }[]; objectives: { id: string; advanced: number; reviewed: number; last_advanced: string | null }[] };
export function sundayOfWeek(date: Date) { return format(addDays(startOfWeek(date, { weekStartsOn: 1 }), 6), "yyyy-MM-dd"); }
export function sundayEntries(sections: Goal2027Section[]): SundayEntry[] {
  const entries: SundayEntry[] = [];
  const walk = (nodes: Goal2027Node[], section: string, depth: number) => nodes.forEach(node => {
    entries.push({ id: node.id, text: node.text, section, depth, advanced: false });
    if (node.children) walk(node.children, section, depth + 1);
  });
  sections.forEach(s => walk(s.items, s.title, 0));
  return entries;
}
export function mergeSundayEntries(current: SundayEntry[], saved: SundayEntry[]) {
  const byId = new Map(saved.map(e => [e.id, e]));
  return [...current.map(e => ({ ...e, advanced: byId.get(e.id)?.advanced ?? false })), ...saved.filter(e => !current.some(c => c.id === e.id))];
}
export function checkSunday(entries: SundayEntry[], id: string, advanced: boolean) { return entries.map(e => e.id === id ? { ...e, advanced } : e); }
