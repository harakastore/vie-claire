import { MissionBoards } from "@/components/MissionBoards";
import { PageHeader } from "@/components/PageHeader";

export default function MissionBoutons() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Mission & boutons"
        description="Votre mission de vie, vos affirmations, vos gratitudes et vos listes personnelles."
      />
      <MissionBoards />
    </div>
  );
}
