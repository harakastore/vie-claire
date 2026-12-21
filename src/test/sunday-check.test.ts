import { describe, expect, it } from "vitest";
import { createInitialGoals2027 } from "@/lib/goals-2027";
import { checkSunday, mergeSundayEntries, sundayEntries, sundayOfWeek } from "@/lib/sunday-check";
describe("Sunday check", () => {
  it("uses the Sunday ending the Monday–Sunday week", () => {
    expect(sundayOfWeek(new Date(2026,11,21))).toBe("2026-12-27");
    expect(sundayOfWeek(new Date(2026,11,27))).toBe("2026-12-27");
    expect(sundayOfWeek(new Date(2026,11,28))).toBe("2027-01-03");
  });
  it("includes annual objectives and nested sub-objectives without inheriting completion", () => {
    const source = createInitialGoals2027(); source[0].items[0].completed = true;
    const entries = sundayEntries(source);
    expect(entries.find(e => e.id === "top-debts-cnss")).toMatchObject({ depth: 1, advanced: false });
    expect(entries.find(e => e.id === "top-cash")?.advanced).toBe(false);
  });
  it("keeps weekly checks independent of the next week and annual completion", () => {
    const source = createInitialGoals2027(); const week = sundayEntries(source);
    const checked = checkSunday(week, "top-cash", true);
    expect(checked.find(e => e.id === "top-cash")?.advanced).toBe(true);
    expect(sundayEntries(source).find(e => e.id === "top-cash")?.advanced).toBe(false);
    expect(source[0].items[0].completed).toBe(false);
    expect(checkSunday(checked,"top-cash",false).find(e => e.id === "top-cash")?.advanced).toBe(false);
  });
  it("restores a previous review and keeps removed objectives in its history", () => {
    const saved = [{id:"removed",text:"Ancien",section:"Domaine",depth:0,advanced:true}];
    expect(mergeSundayEntries([],saved)).toEqual(saved);
    const current = sundayEntries(createInitialGoals2027());
    expect(mergeSundayEntries(current,checkSunday(current,"top-cash",true)).find(e=>e.id==="top-cash")?.advanced).toBe(true);
  });
});

import { buildSheets } from "@/lib/export-excel";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
it("exports independent Sunday checks with their date and objective", () => {
  const sheet = buildSheets({ sunday_reviews: [{ sunday: "2027-01-03", goal_year: 2027, reviewed: true, entries: [{ id: "a", text: "Objectif annuel", section: "Sport", advanced: true }] }] }).find(s => s.name === "Sunday check")!;
  expect(sheet.rows).toEqual([{ sunday: "2027-01-03", year: 2027, reviewed: true, section: "Sport", text: "Objectif annuel", advanced: true }]);
});
