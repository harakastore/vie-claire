export type PlanItem = { id: string; text: string; done: boolean };
export type PlanSection = { id: string; title: string; subtitle?: string; items: PlanItem[] };

const section = (id: string, title: string, subtitle: string, texts: string[]): PlanSection => ({
  id, title, subtitle,
  items: texts.map((text, i) => ({ id: `${id}-${i + 1}`, text, done: false })),
});

export const CABINET_ROADMAP_KEY = "cabinet_roadmap_2027";
export const SPORT_ROADMAP_KEY = "sport_roadmap";

export const createCabinetRoadmap = (): PlanSection[] => [
  section("objectifs", "Objectifs 2027", "Restructurer • Optimiser • Préparer la vente", [
    "Rembourser 80 % des crédits",
    "Optimiser et documenter les process",
    "Stabiliser & augmenter le CA",
    "Préparer et être prêt à la vente",
  ]),
  section("t1", "T1", "Jan – Mar", [
    "Établir un marketing offline : nouveaux panneaux et remplacement des panneaux existants.",
    "Poser le process de maintenance du cabinet et son process de suivi.",
    "Mettre en place des stratégies de fidélisation et de nouveaux actes (implants, esthétique, etc.).",
  ]),
  section("t2", "T2", "Avr – Juin", [
    "Exécuter le marketing offline et online (visibilité, acquisition, notoriété).",
    "Poser une stratégie de re-branding orientée vente (image, signalétique, présentation).",
    "Établir le système d’aménagement et la préparation de vente.",
    "Discuter avec le Dr pour la vente et préparer la déclaration & le bilan.",
  ]),
  section("t3", "T3", "Juil – Sep", [
    "Commencer les travaux de séparation des étages (accès, réseaux, conformité).",
    "Finaliser l’aménagement de l’étage à vendre.",
    "Établir un plan de vente (prix, positionnement, dossier, acheteurs).",
    "Suivi financier et remboursement des crédits (en cours vers 80 %).",
  ]),
  section("t4", "T4", "Oct – Déc", [
    "Finaliser les travaux de séparation.",
    "Finaliser et valider le dossier de vente (bilan, documents, matériel, process).",
    "Être prêt à vendre si tu le décides (acheteurs, négociation, cession).",
    "80 % des crédits remboursés !",
  ]),
  section("resultats", "Résultats visés fin 2027", "", [
    "Crédits – 80 %",
    "CA stable & en hausse",
    "Processus 100 %",
    "Cabinet aménagé et séparé",
    "Prêt à la vente (dossier complet)",
  ]),
];

export const createSportRoadmap = (): PlanSection[] => [
  section("phase-1", "15 décembre → 7 février", "Objectif : 93 kg", [
    "Musculation 3x / semaine",
    "Cardio différents",
    "Jeûner les lundis et jeudis",
    "Arriver à 93 kg",
  ]),
  section("phase-2", "Ramadan · 7 février → 8 mars", "Objectif : 91 kg", [
    "Focus cardio léger",
    "Grosse séance de musculation",
    "Prendre les compléments",
    "Essayer d’arriver à 91 kg",
  ]),
  section("phase-3", "Après Ramadan → fin décembre", "Objectif : marathon", [
    "S’entraîner pour le marathon",
    "Toujours musculation",
    "Footing training",
  ]),
];

export function planProgress(sections: PlanSection[]) {
  const items = sections.flatMap((s) => s.items);
  const done = items.filter((i) => i.done).length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
}

export function updatePlanSection(sections: PlanSection[], sectionId: string, patch: (s: PlanSection) => PlanSection) {
  return sections.map((s) => (s.id === sectionId ? patch(s) : s));
}

export function togglePlanItem(sections: PlanSection[], sectionId: string, itemId: string) {
  return updatePlanSection(sections, sectionId, (s) => ({
    ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)),
  }));
}
