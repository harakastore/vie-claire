import { PageHeader } from "@/components/PageHeader";
import { RoadmapPlan } from "@/components/RoadmapPlan";
import { CABINET_ROADMAP_KEY, createCabinetRoadmap } from "@/lib/plans";

export default function RoadmapCabinet() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Roadmap 2027 — Cabinet dentaire" description="Restructurer • Optimiser • Préparer la vente" />
      <RoadmapPlan
        planKey={CABINET_ROADMAP_KEY}
        initial={createCabinetRoadmap}
        title="Plan d’action sur 12 mois"
        description="Objectifs, trimestres T1 à T4 et résultats visés fin 2027."
        gridClassName="md:grid-cols-2 2xl:grid-cols-3"
      />
    </div>
  );
}
