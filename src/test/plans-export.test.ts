import { describe, expect, it } from "vitest";
import { createCabinetRoadmap, createSportRoadmap, planProgress, togglePlanItem } from "@/lib/plans";
import { weeklyWeightRows } from "@/lib/weekly-weight";
import { buildSheets } from "@/lib/export-excel";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

describe("feuilles de route", () => {
  it("contient la roadmap cabinet de l'image : objectifs, T1 à T4 et résultats", () => {
    const plan = createCabinetRoadmap();
    expect(plan.map((s) => s.title)).toEqual(["Objectifs 2027", "T1", "T2", "T3", "T4", "Résultats visés fin 2027"]);
    expect(plan.map((s) => s.items.length)).toEqual([4, 3, 4, 4, 4, 5]);
  });

  it("contient les trois phases sport avec 93 kg puis 91 kg puis marathon", () => {
    expect(createSportRoadmap().map((s) => s.subtitle)).toEqual(["Objectif : 93 kg", "Objectif : 91 kg", "Objectif : marathon"]);
  });

  it("cocher une ligne fait avancer la progression, décocher la fait reculer", () => {
    const plan = createSportRoadmap();
    const checked = togglePlanItem(plan, "phase-1", "phase-1-1");
    expect(planProgress(checked)).toMatchObject({ done: 1, total: 11 });
    expect(planProgress(togglePlanItem(checked, "phase-1", "phase-1-1")).done).toBe(0);
  });
});

describe("poids du lundi", () => {
  it("range une ligne par lundi et compare au lundi rempli précédent", () => {
    // Wednesday 23 Dec 2026 → current Monday is 21 Dec
    const rows = weeklyWeightRows(new Date(2026, 11, 23), 3, [
      { log_date: "2026-12-21", weight_kg: 93.5 },
      { log_date: "2026-12-07", weight_kg: "95" },
      { log_date: "2026-12-16", weight_kg: 80 },
    ]);
    expect(rows.map((r) => r.monday)).toEqual(["2026-12-21", "2026-12-14", "2026-12-07"]);
    expect(rows.map((r) => r.weight)).toEqual([93.5, null, 95]);
    expect(rows[0].delta).toBe(-1.5);
  });
});

describe("export Excel", () => {
  const sheets = buildSheets({
    credits: [{ id: "c1", person_name: "Banque", amount: 1000, paid_amount: 400, status: "partiel" }],
    credit_payments: [{ id: "p1", credit_id: "c1", amount: 400, paid_at: "2026-11-01", method: "cash" }],
    mission_boards: [{ id: "b1", title: "ACHATS", display: "checklist", sort_order: 0, items: [{ text: "Chemise", completed: true }, { text: "Montre" }] }],
  });
  const cell = (sheet: string, header: string, row = 0) => {
    const s = sheets.find((x) => x.name === sheet)!;
    return s.cols.find((col) => col.h === header)!.v(s.rows[row]);
  };

  it("calcule le reste dû d'un crédit et rattache chaque paiement à son crédit", () => {
    expect(cell("Crédits", "Reste dû (DH)")).toBe(600);
    expect(cell("Paiements des crédits", "Crédit")).toBe("Banque");
  });

  it("met une ligne par élément de bouton avec son état", () => {
    expect(sheets.find((s) => s.name === "Mission & boutons")!.rows).toHaveLength(2);
    expect(cell("Mission & boutons", "Fait", 0)).toBe(true);
    expect(cell("Mission & boutons", "Fait", 1)).toBe(false);
  });

  it("garde des noms de feuille valides pour Excel et inclut les deux roadmaps", () => {
    for (const s of sheets) expect(s.name.length <= 31 && !/[\[\]:*?/\\]/.test(s.name)).toBe(true);
    expect(sheets.find((s) => s.name === "Roadmap cabinet 2027")!.rows).toHaveLength(24);
    expect(sheets.find((s) => s.name === "Roadmap sport")!.rows).toHaveLength(11);
  });
});

import { weightGoalProgress } from "@/lib/weekly-weight";
describe("objectif poids", () => {
  it("calcule le chemin parcouru depuis le poids de début vers la cible", () => {
    const p = weightGoalProgress({ start_weight_kg: 95, target_weight_kg: 93, target_date: "2027-02-07" }, 94, new Date(2026, 11, 21))!;
    expect(p).toMatchObject({ start: 95, current: 94, target: 93, lostSoFar: 1, remaining: 1, pct: 50, daysLeft: 48 });
    expect(weightGoalProgress(null, 94, new Date())).toBeNull();
  });
});
