import { Goals2027Checklist } from "@/components/Goals2027Checklist";
import { PageHeader } from "@/components/PageHeader";

export default function Goals2027() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Suivi goals 2027"
        description="Votre checklist annuelle, vos notes, vos dates et votre progression."
      />
      <Goals2027Checklist />
    </div>
  );
}
