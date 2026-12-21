import { supabase } from "@/integrations/supabase/client";
import type { Goal2027Node, Goal2027Section } from "@/lib/goals-2027";
import { CABINET_ROADMAP_KEY, SPORT_ROADMAP_KEY, createCabinetRoadmap, createSportRoadmap, type PlanSection } from "@/lib/plans";

type Row = Record<string, any>;
type ColType = "text" | "num" | "date" | "datetime" | "bool";
type Col = { h: string; v: (r: Row) => unknown; t?: ColType; w?: number };
export type ExportSheet = { name: string; cols: Col[]; rows: Row[] };
export type PlatformData = Record<string, Row[]>;

/** table → [column used to page through rows, columns to read] */
const TABLES: Record<string, [string, string?]> = {
  expenses: ["id"], revenues: ["id"], credits: ["id"], credit_payments: ["id"], suppliers: ["id"], payments: ["id"],
  sunday_reviews: ["sunday"], goals: ["id"], goals_2027_plan: ["user_id"], daily_tasks: ["id"], daily_day_themes: ["id"],
  block_recurring_tasks: ["id"], block_recurring_logs: ["id"], daily_habits: ["id"], daily_habit_logs: ["id"],
  responsibilities: ["id"], responsibility_logs: ["id"], mission_boards: ["id"], life_mission: ["user_id"],
  user_plans: ["plan_key"], cabinet_tasks: ["id"], cabinet_marketing_strategies: ["id"], cabinet_roadmap: ["id"],
  cabinet_vision: ["user_id"], cnss_config: ["user_id"], cnss_payments: ["id"], personal_items: ["id"],
  learning_items: ["id"], weekly_sports: ["id"], weight_logs: ["id"], sport_disciplines: ["id"], sport_records: ["id"],
  meals: ["id"], meal_items: ["id"], work_sessions: ["id"], tasks: ["id"], habits: ["id"], habit_logs: ["id"],
  activity_history: ["id", "id,occurred_at,section,action"],
};

const PAGE = 1000;
async function fetchAll(table: string, userId: string): Promise<Row[]> {
  const [orderCol, columns = "*"] = TABLES[table];
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await (supabase.from(table as any) as any)
      .select(columns).eq("user_id", userId).order(orderCol).range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(`Lecture impossible (${table}) : ${error.message}`);
    rows.push(...(data || []));
    if (!data || data.length < PAGE) return rows;
  }
}

export async function loadPlatformData(userId: string): Promise<PlatformData> {
  const names = Object.keys(TABLES);
  const results = await Promise.all(names.map((t) => fetchAll(t, userId)));
  return Object.fromEntries(names.map((t, i) => [t, results[i]]));
}

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const JS_DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const c = (h: string, key: string | ((r: Row) => unknown), t: ColType = "text", w?: number): Col =>
  ({ h, v: typeof key === "string" ? (r) => r[key] : key, t, w });
const by = (rows: Row[], key: string) => [...rows].sort((a, b) => String(a[key] ?? "").localeCompare(String(b[key] ?? "")));
const byDesc = (rows: Row[], key: string) => by(rows, key).reverse();
const lookup = (rows: Row[], label: (r: Row) => string) => new Map(rows.map((r) => [r.id, label(r)]));
const creditName = (r: Row) => r.person_name || r.name || r.lender || "";
const creditAmount = (r: Row) => Number(r.amount ?? r.total_amount ?? 0);

function flattenGoals2027(sections: Goal2027Section[]): Row[] {
  const out: Row[] = [];
  const walk = (section: string, nodes: Goal2027Node[], level: number) => nodes.forEach((n) => {
    out.push({ section, level, text: `${"   ".repeat(level - 1)}${n.text}`, completed: n.completed, completedAt: n.completedAt, note: n.note });
    if (n.children) walk(section, n.children, level + 1);
  });
  (sections || []).forEach((s) => walk(s.title, s.items || [], 1));
  return out;
}

const flattenPlan = (sections: PlanSection[]): Row[] =>
  (sections || []).flatMap((s) => s.items.map((i) => ({ section: s.title, subtitle: s.subtitle || "", text: i.text, done: i.done })));

/** Turns the raw platform data into the organised sheets of the Excel file. */
export function buildSheets(db: PlatformData): ExportSheet[] {
  const t = (name: string) => db[name] || [];
  const credits = lookup(t("credits"), creditName);
  const suppliers = lookup(t("suppliers"), (r) => r.name);
  const habits = lookup(t("daily_habits"), (r) => r.title);
  const responsibilities = lookup(t("responsibilities"), (r) => r.title);
  const recurring = lookup(t("block_recurring_tasks"), (r) => r.title);
  const disciplines = new Map(t("sport_disciplines").map((r) => [r.id, r]));
  const meals = new Map(t("meals").map((r) => [r.id, r]));
  const plan = (key: string, initial: () => PlanSection[]) =>
    flattenPlan((t("user_plans").find((p) => p.plan_key === key)?.sections as PlanSection[]) || initial());
  const planCols = [c("Étape", "section", "text", 30), c("Période / objectif", "subtitle", "text", 30), c("Action", "text", "text", 70), c("Fait", "done", "bool")];
  const dayList = (r: Row) => (r.days_of_week?.length ? r.days_of_week.map((d: number) => JS_DAYS[d] ?? d).join(", ") : "Tous les jours");

  const sheets: ExportSheet[] = [
    { name: "Dépenses", rows: byDesc(t("expenses"), "date"), cols: [c("Date", "date", "date"), c("Montant (DH)", "amount", "num"), c("Catégorie", "category"), c("Fournisseur", "vendor"), c("Secteur", "sector"), c("Notes", "notes", "text", 50)] },
    { name: "Revenus", rows: byDesc(t("revenues"), "date"), cols: [c("Date", "date", "date"), c("Montant (DH)", "amount", "num"), c("Catégorie", "category"), c("Notes", "notes", "text", 50)] },
    { name: "Crédits", rows: by(t("credits"), "credit_date"), cols: [
      c("Personne / nom", creditName), c("Type", "credit_type"), c("Date", (r) => r.credit_date || r.start_date, "date"),
      c("Montant (DH)", creditAmount, "num"), c("Déjà payé (DH)", (r) => Number(r.paid_amount || 0), "num"),
      c("Reste dû (DH)", (r) => creditAmount(r) - Number(r.paid_amount || 0), "num"),
      c("Statut", "status"), c("Urgence", "urgency"), c("Secteur", "sector"), c("Mode de paiement", "payment_method"), c("Notes", "notes", "text", 50)] },
    { name: "Paiements des crédits", rows: byDesc(t("credit_payments"), "paid_at"), cols: [c("Date", "paid_at", "date"), c("Crédit", (r) => credits.get(r.credit_id)), c("Montant (DH)", "amount", "num"), c("Mode", "method"), c("Référence", "reference")] },
    { name: "Fournisseurs", rows: by(t("suppliers"), "name"), cols: [c("Nom", "name"), c("Type", "type"), c("Téléphone", "phone"), c("RIB", "rib"), c("Solde (DH)", "balance", "num")] },
    { name: "Paiements fournisseurs", rows: byDesc(t("payments"), "date"), cols: [c("Date", "date", "date"), c("Fournisseur", (r) => r.supplier_name || suppliers.get(r.supplier_id)), c("Montant (DH)", "amount", "num"), c("Payé (DH)", "paid_amount", "num"), c("Statut", "status"), c("Référence", "reference"), c("Nb factures", "invoice_count", "num"), c("Notes", "notes", "text", 50)] },
    { name: "Objectifs", rows: by(by(t("goals"), "created_at"), "type"), cols: [c("Niveau", "type"), c("Objectif", "title", "text", 60), c("Thème", "category"), c("Statut", "status"), c("Progression (%)", "progress", "num"), c("Année", "year", "num"), c("Mois", "month", "num"), c("Semaine du", "week_start", "date"), c("Début", "start_date", "date"), c("Fin", "end_date", "date")] },
    { name: "Sunday check", rows: byDesc(t("sunday_reviews"), "sunday").flatMap(r => (r.entries?.length ? r.entries : [{}]).map((e: Row) => ({ sunday: r.sunday, year: r.goal_year, reviewed: r.reviewed, section: e.section, text: e.text, advanced: e.advanced }))), cols: [c("Dimanche", "sunday", "date"), c("Année des objectifs", "year", "num"), c("Bilan renseigné", "reviewed", "bool"), c("Domaine", "section", "text", 32), c("Objectif", "text", "text", 70), c("Avancée cette semaine", "advanced", "bool")] },
    { name: "Suivi goals 2027", rows: flattenGoals2027(t("goals_2027_plan")[0]?.sections), cols: [c("Domaine", "section", "text", 32), c("Niveau", "level", "num"), c("Objectif", "text", "text", 70), c("Fait", "completed", "bool"), c("Date de réalisation", "completedAt", "date"), c("Note", "note", "text", 50)] },
    { name: "Mission & boutons", rows: [
      ...t("life_mission").map((m) => ({ board: "MISSION DE VIE", text: m.mission_text })),
      ...by(t("mission_boards"), "sort_order").sort((a, b) => a.sort_order - b.sort_order).flatMap((b) =>
        (b.items?.length ? b.items : [{}]).map((i: Row, n: number) => ({ board: b.title, mode: b.display, n: b.items?.length ? n + 1 : null, text: i.text, detail: i.detail, completed: b.display === "checklist" && i.text ? Boolean(i.completed) : null }))),
    ], cols: [c("Bouton", "board", "text", 40), c("Mode", "mode"), c("N°", "n", "num"), c("Élément", "text", "text", 80), c("Détail", "detail", "text", 40), c("Fait", "completed", "bool")] },
    { name: "Tâches quotidiennes", rows: byDesc(t("daily_tasks"), "day_date"), cols: [c("Date", "day_date", "date"), c("Bloc", "block"), c("Heure", "scheduled_time"), c("Tâche", "title", "text", 60), c("Priorité", "priority"), c("Faite", "completed", "bool")] },
    { name: "Thèmes des jours", rows: byDesc(t("daily_day_themes"), "day_date"), cols: [c("Date", "day_date", "date"), c("Thème", "theme", "text", 50)] },
    { name: "Tâches fixes des blocs", rows: by(t("block_recurring_tasks"), "block_key"), cols: [c("Tâche", "title", "text", 50), c("Bloc", "block_key"), c("Heure", "scheduled_time"), c("Jours", dayList, "text", 40), c("Active", "active", "bool")] },
    { name: "Tâches fixes - suivi", rows: byDesc(t("block_recurring_logs"), "day_date"), cols: [c("Date", "day_date", "date"), c("Tâche", (r) => recurring.get(r.task_id), "text", 50)] },
    { name: "Discipline", rows: by(t("daily_habits"), "sort_order"), cols: [c("Habitude", "title", "text", 50), c("Catégorie", "category"), c("Sous-catégorie", "sub_category"), c("Jours", dayList, "text", 40), c("Active", "active", "bool")] },
    { name: "Discipline - suivi", rows: byDesc(t("daily_habit_logs"), "day_date"), cols: [c("Date", "day_date", "date"), c("Habitude", (r) => habits.get(r.habit_id), "text", 50), c("Faite", "completed", "bool")] },
    { name: "Responsabilités", rows: by(t("responsibilities"), "category"), cols: [c("Responsabilité", "title", "text", 50), c("Catégorie", "category"), c("Type", "kind"), c("Fréquence", "frequency"), c("Début", "start_date", "date"), c("Fin", "end_date", "date"), c("Dates choisies", (r) => (r.selected_dates || []).join(", "), "text", 40), c("Bloc", "block_key"), c("Heure", "scheduled_time"), c("Active", "active", "bool")] },
    { name: "Responsabilités - suivi", rows: byDesc(t("responsibility_logs"), "day_date"), cols: [c("Date", "day_date", "date"), c("Responsabilité", (r) => responsibilities.get(r.responsibility_id), "text", 50), c("Faite", "completed", "bool")] },
    { name: "Roadmap cabinet 2027", rows: plan(CABINET_ROADMAP_KEY, createCabinetRoadmap), cols: planCols },
    { name: "Cabinet - tâches", rows: by(t("cabinet_tasks"), "type"), cols: [c("Rubrique", "type"), c("Titre", "title", "text", 50), c("Description", "description", "text", 60), c("Priorité", "priority"), c("Statut", "status"), c("Fréquence", "frequency")] },
    { name: "Cabinet - marketing", rows: by(t("cabinet_marketing_strategies"), "order_index"), cols: [c("Stratégie", "title", "text", 50), c("Description", "description", "text", 60), c("Priorité", "priority"), c("Statut", "status")] },
    { name: "Cabinet - roadmap", rows: by(t("cabinet_roadmap"), "target_date"), cols: [c("Étape", "title", "text", 50), c("Description", "description", "text", 60), c("Date cible", "target_date", "date"), c("Statut", "status")] },
    { name: "Cabinet - vision", rows: t("cabinet_vision"), cols: [c("Vision", "vision_text", "text", 120), c("Mise à jour", "updated_at", "datetime")] },
    { name: "CNSS", rows: [...t("cnss_config").map((r) => ({ label: "Total dû", amount: r.total_due })), ...byDesc(t("cnss_payments"), "paid_at").map((r) => ({ label: "Paiement", amount: r.amount, paid_at: r.paid_at, note: r.note }))], cols: [c("Ligne", "label"), c("Date", "paid_at", "date"), c("Montant (DH)", "amount", "num"), c("Note", "note", "text", 50)] },
    { name: "Moi-même", rows: by(t("personal_items"), "type"), cols: [c("Rubrique", "type"), c("Titre", "title", "text", 50), c("Description", "description", "text", 60), c("Priorité", "priority"), c("Statut", "status")] },
    { name: "Apprentissage", rows: by(t("learning_items"), "category"), cols: [c("Domaine", "category"), c("Titre", "title", "text", 50), c("Statut", "status"), c("Terminé le", "completed_at", "datetime"), c("Lien", "resource_url", "text", 40), c("Notes", "notes", "text", 60)] },
    { name: "Roadmap sport", rows: plan(SPORT_ROADMAP_KEY, createSportRoadmap), cols: planCols },
    { name: "Sport - programme", rows: byDesc(t("weekly_sports"), "week_start").sort((a, b) => (a.week_start === b.week_start ? a.day_index - b.day_index : 0)), cols: [c("Semaine du", "week_start", "date"), c("Jour", (r) => DAYS[r.day_index]), c("Heure", "sport_time"), c("Programme", "program", "text", 70), c("Séance faite", "completed", "bool")] },
    { name: "Poids", rows: byDesc(t("weight_logs"), "log_date"), cols: [c("Date", "log_date", "date"), c("Jour", (r) => JS_DAYS[new Date(`${r.log_date}T00:00:00Z`).getUTCDay()]), c("Poids (kg)", "weight_kg", "num")] },
    { name: "Performances sport", rows: byDesc(t("sport_records"), "recorded_at"), cols: [c("Date", "recorded_at", "date"), c("Exercice", (r) => disciplines.get(r.discipline_id)?.name), c("Valeur", "value", "num"), c("Unité", (r) => disciplines.get(r.discipline_id)?.unit), c("Note", "note", "text", 50)] },
    { name: "Repas", rows: t("meal_items").map((i) => ({ ...i, day_date: meals.get(i.meal_id)?.day_date, meal_type: meals.get(i.meal_id)?.meal_type })).sort((a, b) => String(b.day_date).localeCompare(String(a.day_date))), cols: [c("Date", "day_date", "date"), c("Repas", "meal_type"), c("Aliment", "name", "text", 50), c("Kcal", "kcal", "num"), c("Protéines (g)", "protein_g", "num")] },
    { name: "Sessions de travail", rows: byDesc(t("work_sessions"), "started_at"), cols: [c("Début", "started_at", "datetime"), c("Fin", "ended_at", "datetime"), c("Durée (min)", (r) => (r.duration_seconds == null ? null : Math.round(r.duration_seconds / 60)), "num"), c("Tâche", "note", "text", 60)] },
    { name: "Engagements (archive)", rows: by(t("tasks"), "due_date"), cols: [c("Titre", "title", "text", 60), c("Échéance", "due_date", "date"), c("Priorité", "priority"), c("Catégorie", "category"), c("Statut", "status")] },
    { name: "Habitudes mens. (archive)", rows: by(t("habits"), "title"), cols: [c("Habitude", "title", "text", 50), c("Secteur", "sector"), c("Fréquence", "frequency"), c("Active", "active", "bool"), c("Mois validés", (r) => t("habit_logs").filter((l) => l.habit_id === r.id && l.completed).map((l) => `${String(l.month).padStart(2, "0")}/${l.year}`).join(", "), "text", 50)] },
    { name: "Historique", rows: byDesc(t("activity_history"), "occurred_at"), cols: [c("Date", "occurred_at", "datetime"), c("Section", "section"), c("Action", "action")] },
  ];
  return sheets;
}

const HEADER = { fontWeight: "bold", backgroundColor: "#14532D", textColor: "#FFFFFF" } as const;
const DEFAULT_WIDTH: Record<ColType, number> = { text: 24, num: 16, date: 14, datetime: 18, bool: 10 };

function toCell(value: unknown, type: ColType = "text") {
  if (value === null || value === undefined || value === "") return null;
  if (type === "num") { const n = Number(value); return Number.isFinite(n) ? { value: n, type: Number } : { value: String(value), type: String }; }
  if (type === "bool") return { value: value ? "Oui" : "Non", type: String };
  if (type === "date") {
    const d = new Date(`${String(value).slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(d.getTime()) ? { value: String(value), type: String } : { value: d, type: Date, format: "dd/mm/yyyy" };
  }
  if (type === "datetime") {
    const d = new Date(String(value));
    return { value: Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }), type: String };
  }
  return { value: String(value), type: String, wrap: true };
}

export async function sheetsToBlob(sheets: ExportSheet[]): Promise<Blob> {
  const { default: writeExcelFile } = await import("write-excel-file/universal-single-thread");
  const summary = {
    sheet: "Sommaire",
    columns: [{ width: 34 }, { width: 18 }],
    stickyRowsCount: 1,
    data: [
      [{ value: "Feuille", ...HEADER }, { value: "Nombre de lignes", ...HEADER }],
      ...sheets.map((s) => [{ value: s.name, type: String }, { value: s.rows.length, type: Number }]),
      [null, null],
      [{ value: "Export du", type: String, fontWeight: "bold" }, { value: new Date().toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }), type: String }],
    ],
  };
  const body = sheets.map((s) => ({
    sheet: s.name,
    columns: s.cols.map((col) => ({ width: col.w ?? DEFAULT_WIDTH[col.t ?? "text"] })),
    stickyRowsCount: 1,
    data: [s.cols.map((col) => ({ value: col.h, ...HEADER })), ...s.rows.map((r) => s.cols.map((col) => toCell(col.v(r), col.t)))],
  }));
  return (writeExcelFile as any)([summary, ...body]).toBlob();
}
