import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { Scale, Target, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HideButton } from "@/components/SectionHide";
import { toast } from "@/hooks/use-toast";
import { weightGoalProgress, type WeightLog } from "@/lib/weekly-weight";

/** "Objectif poids": start, current, target and remaining weight. The current weight is the latest weight entered. */
export function WeightGoalCard({ onHide }: { onHide?: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const goalKey = ["weight_goal", user?.id];
  const { data: goal } = useQuery({
    queryKey: goalKey,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("weight_goal").select("*").eq("user_id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  // Same list as the Monday weights card, so a new weight updates this card at once.
  const { data: logs = [] } = useQuery({
    queryKey: ["weight_logs", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("weight_logs").select("log_date, weight_kg").eq("user_id", user!.id).order("log_date", { ascending: false }).limit(500);
      if (error) throw error;
      return (data || []) as WeightLog[];
    },
  });
  const latest = [...logs].sort((a, b) => b.log_date.localeCompare(a.log_date))[0];
  const currentWeight = latest ? Number(latest.weight_kg) : null;
  const progress = weightGoalProgress(goal, currentWeight, new Date());

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalStart, setGoalStart] = useState("93.5");
  const [goalTarget, setGoalTarget] = useState("90");
  const [goalDate, setGoalDate] = useState("2027-02-07");

  useEffect(() => {
    if (goal) {
      setGoalStart(String(goal.start_weight_kg));
      setGoalTarget(String(goal.target_weight_kg));
      setGoalDate(goal.target_date);
    }
  }, [goal]);

  const handleSaveGoal = async () => {
    const s = parseFloat(goalStart.replace(",", ".")), t = parseFloat(goalTarget.replace(",", "."));
    if (!user || isNaN(s) || isNaN(t) || !goalDate) return;
    const previous = goal;
    const next = { ...(goal || {}), user_id: user.id, start_weight_kg: s, target_weight_kg: t, target_date: goalDate, start_date: goal?.start_date || format(new Date(), "yyyy-MM-dd") };
    queryClient.setQueryData(goalKey, next);
    setEditingGoal(false);
    const { error } = await supabase.from("weight_goal").upsert(
      { user_id: user.id, start_weight_kg: s, target_weight_kg: t, start_date: next.start_date, target_date: goalDate }, { onConflict: "user_id" });
    if (error) { queryClient.setQueryData(goalKey, previous); toast({ title: "Enregistrement impossible", description: error.message, variant: "destructive" }); }
    else toast({ title: "Objectif mis à jour 🎯" });
  };

  const motivationalMsg = (() => {
    if (!progress) return "Entre ton poids du lundi pour démarrer le suivi";
    if (progress.pct >= 100) return "🏆 Objectif atteint ! Bravo champion !";
    if (progress.pct >= 75) return "🔥 Tu y es presque, continue !";
    if (progress.pct >= 50) return "💪 Plus de la moitié du chemin parcouru !";
    if (progress.pct >= 25) return "⚡ Belle dynamique, tiens bon !";
    if (progress.pct > 0) return "🚀 C'est parti, premiers résultats visibles !";
    return "🎯 Le chemin commence aujourd'hui";
  })();

  return (
    <Card className="overflow-hidden border-2 border-primary/20 shadow-lg">
      <div
        className="p-5"
        style={{ background: "linear-gradient(135deg, hsl(280, 60%, 25%) 0%, hsl(220, 70%, 30%) 100%)" }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4 text-white">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Scale className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight">Objectif poids</h3>
              <p className="text-xs opacity-80">{motivationalMsg}</p>
            </div>
          </div>
          {onHide && <HideButton label="Objectif poids" onClick={onHide} className="border-white/40 bg-white/15 text-white hover:bg-white/25 hover:text-white" />}
        </div>
      </div>

      <CardContent className="p-5 space-y-4">
        {progress ? (
          <>
            {/* Big numbers */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Début</p>
                <p className="text-2xl font-black tabular-nums mt-1">{progress.start.toFixed(1)}<span className="text-xs text-muted-foreground ml-0.5">kg</span></p>
              </div>
              <div className="text-center p-3 rounded-lg bg-primary/10 border-2 border-primary/30">
                <p className="text-[10px] uppercase tracking-wider text-primary font-bold">Actuel</p>
                <p className="text-2xl font-black tabular-nums mt-1 text-primary">{progress.current.toFixed(1)}<span className="text-xs ml-0.5">kg</span></p>
              </div>
              <div className="text-center p-3 rounded-lg bg-emerald-500/10 border-2 border-emerald-500/30">
                <p className="text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center gap-1"><Target className="h-3 w-3" /> Cible</p>
                <p className="text-2xl font-black tabular-nums mt-1 text-emerald-700 dark:text-emerald-400">{progress.target.toFixed(1)}<span className="text-xs ml-0.5">kg</span></p>
              </div>
              <div className="text-center p-3 rounded-lg bg-amber-500/10 border-2 border-amber-500/30">
                <p className="text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold">Reste</p>
                <p className="text-2xl font-black tabular-nums mt-1 text-amber-700 dark:text-amber-400">{progress.remaining > 0 ? progress.remaining.toFixed(1) : 0}<span className="text-xs ml-0.5">kg</span></p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{progress.daysLeft > 0 ? `${progress.daysLeft}j restants` : "Échéance dépassée"}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-500" /> Progression
                </span>
                <span className="font-black text-lg tabular-nums">{progress.pct.toFixed(0)}%</span>
              </div>
              <div className="h-4 bg-muted rounded-full overflow-hidden relative">
                <div
                  className="h-full transition-all duration-700 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 shadow-md"
                  style={{ width: `${progress.pct}%` }}
                />
                {progress.pct >= 100 && (
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white">🏆 OBJECTIF ATTEINT</div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Tu as perdu <strong className="text-emerald-600">{progress.lostSoFar.toFixed(1)} kg</strong> sur {progress.totalToLose.toFixed(1)} kg objectif
              </p>
            </div>
          </>
        ) : (
          <div className="text-center py-4 text-sm text-muted-foreground">
            {currentWeight === null
              ? "Entre ton poids du lundi pour activer le suivi."
              : "Configure ton objectif ci-dessous."}
          </div>
        )}

        {/* Goal config */}
        <div className="pt-3 border-t">
          {!editingGoal ? (
            <Button variant="outline" size="sm" onClick={() => setEditingGoal(true)} className="w-full">
              <Target className="h-3.5 w-3.5 mr-1.5" /> {goal ? "Modifier l'objectif" : "Définir mon objectif"}
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-[10px]">Poids de début</Label>
                  <Input type="number" step="0.1" value={goalStart} onChange={(e) => setGoalStart(e.target.value)} className="h-9 tabular-nums" />
                </div>
                <div>
                  <Label className="text-[10px]">Poids cible</Label>
                  <Input type="number" step="0.1" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} className="h-9 tabular-nums" />
                </div>
                <div>
                  <Label className="text-[10px]">Date cible</Label>
                  <Input type="date" value={goalDate} onChange={(e) => setGoalDate(e.target.value)} className="h-9" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSaveGoal} className="flex-1">Sauvegarder</Button>
                <Button size="sm" variant="outline" onClick={() => setEditingGoal(false)}>Annuler</Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
