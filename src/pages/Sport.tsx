import { useEffect, useMemo, useState } from "react";
import { format, startOfWeek, addDays, isSameDay, subWeeks, differenceInCalendarDays, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CheckSquare, ChevronLeft, ChevronRight, Dumbbell, Flame,
  TrendingDown, TrendingUp, Copy, Utensils, Clock, Plus, Trash2,
  Target, Scale, Trophy, Coffee, Sandwich, Apple, Moon
} from "lucide-react";
import heroPhoto from "@/assets/discipline-hero.png";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { RoadmapPlan } from "@/components/RoadmapPlan";
import { MondayWeights } from "@/components/MondayWeights";
import { WeightGoalCard } from "@/components/WeightGoalCard";
import { useHiddenSections, HideButton, HiddenBar } from "@/components/SectionHide";
import { Eye } from "lucide-react";
import { SPORT_ROADMAP_KEY, createSportRoadmap } from "@/lib/plans";

const DAY_NAMES = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const BASAL_KCAL = 2000;

const MEAL_TYPES = [
  { key: "petit_dej", label: "Petit-déj", icon: Coffee, color: "hsl(35, 85%, 55%)" },
  { key: "dej", label: "Déjeuner", icon: Sandwich, color: "hsl(15, 80%, 55%)" },
  { key: "collation", label: "Collation", icon: Apple, color: "hsl(150, 60%, 45%)" },
  { key: "diner", label: "Dîner", icon: Moon, color: "hsl(250, 55%, 55%)" },
];

export default function Sport() {
  const { user } = useAuth();
  const sections = useHiddenSections("sport");
  const now = new Date();
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(now, { weekStartsOn: 1 }));
  const wsStr = format(weekStart, "yyyy-MM-dd");
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const [weeklySports, setWeeklySports] = useState<any[]>([]);
  const [meals, setMeals] = useState<any[]>([]);
  const [mealItems, setMealItems] = useState<any[]>([]);
  const [weightLogs, setWeightLogs] = useState<any[]>([]);
  const [weightGoal, setWeightGoal] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New item draft per meal (free text + AI-parsed)
  const [newItem, setNewItem] = useState<Record<string, { name: string; kcal: string; protein: string }>>({});
  const [parsingKey, setParsingKey] = useState<string | null>(null);
  const [estimatingBurn, setEstimatingBurn] = useState<number | null>(null);
  const [todayWeight, setTodayWeight] = useState("");

  const fetchAll = async () => {
    if (!user) return;
    setLoading(true);
    const weekDates = weekDays.map(d => format(d, "yyyy-MM-dd"));
    const [sportsRes, mealsRes, weightsRes, goalRes] = await Promise.all([
      (supabase.from("weekly_sports" as any) as any).select("*").eq("week_start", wsStr),
      (supabase.from("meals" as any) as any).select("*").in("day_date", weekDates),
      (supabase.from("weight_logs" as any) as any).select("*").order("log_date", { ascending: false }).limit(60),
      (supabase.from("weight_goal" as any) as any).select("*").maybeSingle(),
    ]);
    setWeeklySports(sportsRes.data || []);
    const mealsData = mealsRes.data || [];
    setMeals(mealsData);
    if (mealsData.length > 0) {
      const ids = mealsData.map((m: any) => m.id);
      const itemsRes = await (supabase.from("meal_items" as any) as any).select("*").in("meal_id", ids);
      setMealItems(itemsRes.data || []);
    } else {
      setMealItems([]);
    }
    setWeightLogs(weightsRes.data || []);
    setWeightGoal(goalRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, [user, wsStr]);

  // ===== SPORT =====
  const upsertSport = async (dayIndex: number, patch: any) => {
    if (!user) return;
    if ("kcal_eaten" in patch || "kcal_burned" in patch) patch = { ...patch, kcal_logged: true };
    const existing = weeklySports.find((s: any) => s.day_index === dayIndex && s.id);
    if (existing) {
      await (supabase.from("weekly_sports" as any) as any).update(patch).eq("id", existing.id);
    } else {
      const payload: any = { user_id: user.id, week_start: wsStr, day_index: dayIndex, program: "", kcal_eaten: 0, kcal_burned: 0, completed: false, ...patch };
      const { data } = await (supabase.from("weekly_sports" as any) as any).insert(payload).select().single();
      if (data) setWeeklySports((prev) => {
        const idx = prev.findIndex(s => s.day_index === dayIndex);
        if (idx >= 0) { const u = [...prev]; u[idx] = data; return u; }
        return [...prev, data];
      });
    }
  };

  const updateLocalSport = (dayIndex: number, patch: any) => {
    setWeeklySports((prev) => {
      const idx = prev.findIndex((s: any) => s.day_index === dayIndex);
      if (idx >= 0) { const u = [...prev]; u[idx] = { ...u[idx], ...patch }; return u; }
      return [...prev, { day_index: dayIndex, program: "", completed: false, kcal_eaten: 0, kcal_burned: 0, ...patch }];
    });
  };

  const toggleCompleted = (dayIndex: number) => {
    const existing = weeklySports.find((s: any) => s.day_index === dayIndex);
    const newVal = !(existing?.completed);
    updateLocalSport(dayIndex, { completed: newVal });
    upsertSport(dayIndex, { completed: newVal });
  };

  const copyFromLastWeek = async () => {
    if (!user) return;
    const prevWs = format(subWeeks(weekStart, 1), "yyyy-MM-dd");
    const { data } = await (supabase.from("weekly_sports" as any) as any).select("*").eq("week_start", prevWs);
    if (!data || data.length === 0) {
      toast({ title: "Rien à copier", description: "Aucune donnée pour la semaine précédente." });
      return;
    }
    const rows = data.map((s: any) => ({
      user_id: user.id, week_start: wsStr, day_index: s.day_index,
      program: s.program || "", sport_time: s.sport_time, kcal_eaten: 0, kcal_burned: 0, completed: false,
    }));
    await (supabase.from("weekly_sports" as any) as any).delete().eq("user_id", user.id).eq("week_start", wsStr);
    await (supabase.from("weekly_sports" as any) as any).insert(rows);
    toast({ title: "Programme copié 📋", description: `${rows.length} jour(s) copié(s).` });
    fetchAll();
  };

  // ===== MEALS =====
  const ensureMeal = async (dateStr: string, mealType: string): Promise<string | null> => {
    if (!user) return null;
    const existing = meals.find((m: any) => m.day_date === dateStr && m.meal_type === mealType);
    if (existing) return existing.id;
    const { data } = await (supabase.from("meals" as any) as any)
      .insert({ user_id: user.id, day_date: dateStr, meal_type: mealType, completed: false })
      .select().single();
    if (data) {
      setMeals((prev) => [...prev, data]);
      return data.id;
    }
    return null;
  };

  const toggleMealCompleted = async (dateStr: string, mealType: string) => {
    const existing = meals.find((m: any) => m.day_date === dateStr && m.meal_type === mealType);
    if (!existing) return;
    const newVal = !existing.completed;
    setMeals((prev) => prev.map(m => m.id === existing.id ? { ...m, completed: newVal } : m));
    await (supabase.from("meals" as any) as any).update({ completed: newVal }).eq("id", existing.id);
  };

  const addMealItem = async (dateStr: string, mealType: string) => {
    if (!user) return;
    const draft = newItem[`${dateStr}-${mealType}`];
    if (!draft || !draft.name.trim()) return;
    const mealId = await ensureMeal(dateStr, mealType);
    if (!mealId) return;
    const payload = {
      user_id: user.id,
      meal_id: mealId,
      name: draft.name.trim(),
      kcal: parseFloat(draft.kcal) || 0,
      protein_g: parseFloat(draft.protein) || 0,
    };
    const { data } = await (supabase.from("meal_items" as any) as any).insert(payload).select().single();
    if (data) {
      setMealItems((prev) => [...prev, data]);
      setNewItem((prev) => ({ ...prev, [`${dateStr}-${mealType}`]: { name: "", kcal: "", protein: "" } }));
    }
  };

  const addMealItemSmart = async (dateStr: string, mealType: string) => {
    if (!user) return;
    const draftKey = `${dateStr}-${mealType}`;
    const draft = newItem[draftKey];
    if (!draft || !draft.name.trim()) return;
    setParsingKey(draftKey);
    try {
      const { data: parsed, error } = await supabase.functions.invoke("parse-meal", {
        body: { text: draft.name.trim() },
      });
      if (error || !parsed) {
        toast({ title: "Erreur", description: "Impossible d'analyser le repas", variant: "destructive" });
        return;
      }
      const mealId = await ensureMeal(dateStr, mealType);
      if (!mealId) return;
      const payload = {
        user_id: user.id,
        meal_id: mealId,
        name: parsed.name || draft.name.trim(),
        kcal: parsed.kcal || 0,
        protein_g: parsed.protein_g || 0,
      };
      const { data } = await (supabase.from("meal_items" as any) as any).insert(payload).select().single();
      if (data) {
        setMealItems((prev) => [...prev, data]);
        setNewItem((prev) => ({ ...prev, [draftKey]: { name: "", kcal: "", protein: "" } }));
        toast({ title: "✓ Ajouté", description: `${data.kcal} kcal · ${data.protein_g}g prot` });
      }
    } finally {
      setParsingKey(null);
    }
  };

  const deleteMealItem = async (id: string) => {
    setMealItems((prev) => prev.filter(i => i.id !== id));
    await (supabase.from("meal_items" as any) as any).delete().eq("id", id);
  };

  const estimateBurnedKcal = async (dayIndex: number) => {
    const sp = weeklySports.find(s => s.day_index === dayIndex);
    const program = sp?.program?.trim();
    if (!program) return;
    setEstimatingBurn(dayIndex);
    try {
      const { data, error } = await supabase.functions.invoke("parse-meal", {
        body: { text: program, type: "exercise" },
      });
      if (error || !data?.kcal_burned) {
        toast({ title: "Erreur", description: "Impossible d'estimer", variant: "destructive" });
        return;
      }
      updateLocalSport(dayIndex, { kcal_burned: data.kcal_burned });
      await upsertSport(dayIndex, { kcal_burned: data.kcal_burned });
      toast({ title: "🔥 Estimé", description: `${data.kcal_burned} kcal brûlées` });
    } finally {
      setEstimatingBurn(null);
    }
  };

  // ===== WEIGHT =====
  const logWeightToday = async () => {
    if (!user || !todayWeight) return;
    const w = parseFloat(todayWeight);
    if (isNaN(w)) return;
    const today = format(now, "yyyy-MM-dd");
    const { data } = await (supabase.from("weight_logs" as any) as any)
      .upsert({ user_id: user.id, log_date: today, weight_kg: w }, { onConflict: "user_id,log_date" })
      .select().single();
    if (data) {
      setWeightLogs((prev) => [data, ...prev.filter((l: any) => l.log_date !== today)]);
      setTodayWeight("");
      toast({ title: "Poids enregistré 💪", description: `${w} kg` });
    }
  };

  const saveGoal = async (start: number, target: number, targetDate: string) => {
    if (!user) return;
    const startDate = format(now, "yyyy-MM-dd");
    const { data } = await (supabase.from("weight_goal" as any) as any)
      .upsert({ user_id: user.id, start_weight_kg: start, target_weight_kg: target, start_date: startDate, target_date: targetDate }, { onConflict: "user_id" })
      .select().single();
    if (data) setWeightGoal(data);
  };

  // ===== AGGREGATES =====
  const dayMeals = (dateStr: string) => meals.filter((m: any) => m.day_date === dateStr);
  const mealItemsFor = (mealId: string) => mealItems.filter((i: any) => i.meal_id === mealId);
  const mealTotals = (mealId: string) => {
    const items = mealItemsFor(mealId);
    return {
      kcal: items.reduce((a, i) => a + Number(i.kcal || 0), 0),
      protein: items.reduce((a, i) => a + Number(i.protein_g || 0), 0),
    };
  };
  const dayMealTotals = (dateStr: string, onlyCompleted = true) => {
    const dms = dayMeals(dateStr).filter((m: any) => onlyCompleted ? m.completed : true);
    let kcal = 0, protein = 0;
    dms.forEach((m: any) => {
      const t = mealTotals(m.id);
      kcal += t.kcal; protein += t.protein;
    });
    return { kcal, protein };
  };

  const weeklyMealKcalEaten = useMemo(() => {
    return weekDays.reduce((acc, d) => acc + dayMealTotals(format(d, "yyyy-MM-dd"), true).kcal, 0);
  }, [meals, mealItems, weekDays]);

  const totalBurned = weeklySports.reduce((acc, s) => acc + (s.kcal_burned || 0), 0);
  const totalNet = weeklyMealKcalEaten - (BASAL_KCAL * 7) - totalBurned;
  const sportDays = weeklySports.filter((s) => s.completed).length;

  // Weight progression
  const currentWeight = weightLogs[0]?.weight_kg ? Number(weightLogs[0].weight_kg) : null;
  const goalProgress = useMemo(() => {
    if (!weightGoal || currentWeight === null) return null;
    const start = Number(weightGoal.start_weight_kg);
    const target = Number(weightGoal.target_weight_kg);
    const totalToLose = start - target;
    const lostSoFar = start - currentWeight;
    const pct = totalToLose !== 0 ? Math.max(0, Math.min(100, (lostSoFar / totalToLose) * 100)) : 0;
    const daysLeft = differenceInCalendarDays(parseISO(weightGoal.target_date), now);
    const remaining = currentWeight - target;
    return { start, target, current: currentWeight, lostSoFar, totalToLose, pct, daysLeft, remaining };
  }, [weightGoal, currentWeight]);

  if (loading) return <div className="p-6 text-sm text-muted-foreground">Chargement…</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* HERO */}
      <div
        className="rounded-2xl p-5 shadow-xl text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, hsl(220, 80%, 45%), hsl(190, 75%, 45%) 60%, hsl(160, 70%, 40%))" }}
      >
        <div className="absolute -top-8 -right-8 opacity-10"><Dumbbell className="h-44 w-44" /></div>
        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-start gap-5">
            <img
              src={heroPhoto}
              alt="Objectif physique"
              className="h-32 w-32 sm:h-40 sm:w-40 rounded-2xl object-cover ring-4 ring-white/40 shadow-2xl shrink-0"
            />
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-3 py-1 text-xs font-bold mb-2">
                🏋️ SPORT & NUTRITION
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Programme hebdomadaire</h1>
              <p className="text-sm opacity-90 mt-1">Semaine du {format(weekStart, "d MMM", { locale: fr })} au {format(addDays(weekStart, 6), "d MMM yyyy", { locale: fr })}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
          {sections.hiddenCount > 0 && (
            <Button size="sm" variant="secondary" onClick={sections.showAll}>
              <Eye className="mr-1.5 h-3.5 w-3.5" /> Tout afficher ({sections.hiddenCount})
            </Button>
          )}
          <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center min-w-[120px]">
            <Dumbbell className="h-4 w-4 mx-auto mb-1" />
            <p className="text-xl font-black tabular-nums">{sportDays}/7</p>
            <p className="text-[10px] opacity-80 uppercase">Sessions</p>
          </div>
          </div>
        </div>
      </div>

      {/* PROGRAMME DU JOUR */}
      {(() => {
        const todayIdx = weekDays.findIndex(d => isSameDay(d, now));
        if (todayIdx < 0) return null;
        if (sections.isHidden("today")) return <HiddenBar label="Programme d'aujourd'hui" onClick={() => sections.toggle("today")} />;
        const sp = weeklySports.find((s: any) => s.day_index === todayIdx);
        const program = sp?.program?.trim();
        const kcalBurned = sp?.kcal_burned || 0;
        const dateStr = format(weekDays[todayIdx], "yyyy-MM-dd");
        const tot = dayMealTotals(dateStr, true);
        return (
          <Card className="border-2 border-primary/40 shadow-lg">
            <CardHeader className="py-3 px-4 bg-gradient-to-r from-primary/10 to-transparent">
              <CardTitle className="text-base flex items-center gap-2">
                <Flame className="h-4 w-4 text-primary" />
                Programme d'aujourd'hui — {format(now, "EEEE d MMMM", { locale: fr })}
                <HideButton label="Programme d'aujourd'hui" onClick={() => sections.toggle("today")} className="ml-auto" />
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {program ? (
                <div className="flex items-start gap-2">
                  <Dumbbell className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <p className="text-sm whitespace-pre-wrap">{program}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">Aucun programme défini pour aujourd'hui.</p>
              )}
            </CardContent>
          </Card>
        );
      })()}


      {/* OBJECTIF POIDS */}
      {sections.isHidden("goal")
        ? <HiddenBar label="Objectif poids" onClick={() => sections.toggle("goal")} />
        : <WeightGoalCard onHide={() => sections.toggle("goal")} />}

      {/* ROADMAP ANNUELLE */}
      {sections.isHidden("roadmap") ? <HiddenBar label="Roadmap annuelle sport" onClick={() => sections.toggle("roadmap")} /> : (
        <RoadmapPlan
          planKey={SPORT_ROADMAP_KEY}
          initial={createSportRoadmap}
          title="Roadmap annuelle sport"
          description="Vos phases de l’année : objectifs de poids, musculation, cardio et marathon."
          gridClassName="lg:grid-cols-3"
          newSectionLabel="Ajouter une phase"
          onHide={() => sections.toggle("roadmap")}
        />
      )}

      {/* POIDS DU LUNDI */}
      {sections.isHidden("weights")
        ? <HiddenBar label="Mon poids chaque lundi" onClick={() => sections.toggle("weights")} />
        : <MondayWeights onHide={() => sections.toggle("weights")} />}

      {sections.isHidden("week") && <HiddenBar label="Programme de la semaine" onClick={() => sections.toggle("week")} />}
      {!sections.isHidden("week") && (<>
      {/* Toolbar */}
      <Card>
        <CardContent className="pt-4 pb-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setWeekStart(addDays(weekStart, -7))}>
              <ChevronLeft className="h-4 w-4 mr-1" /> Précédente
            </Button>
            <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(now, { weekStartsOn: 1 }))}>
              Cette semaine
            </Button>
            <Button variant="outline" size="sm" onClick={() => setWeekStart(addDays(weekStart, 7))}>
              Suivante <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
<div className="flex items-center gap-2">
          <Button size="sm" onClick={copyFromLastWeek} className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white">
            <Copy className="h-3.5 w-3.5 mr-1.5" /> Copier programme semaine précédente
          </Button>
          <HideButton label="Programme de la semaine" onClick={() => sections.toggle("week")} />
          </div>
        </CardContent>
      </Card>

      {/* Days */}
      <div className="space-y-4">
        {DAY_NAMES.map((d, i) => {
          const dateStr = format(weekDays[i], "yyyy-MM-dd");
          const sp = weeklySports.find((s: any) => s.day_index === i);
          const isCompleted = !!(sp?.completed);
          const kcalBurned = sp?.kcal_burned || 0;
          const isToday = isSameDay(weekDays[i], now);
          const dayTot = dayMealTotals(dateStr, true);
          const dayTotPlanned = dayMealTotals(dateStr, false);
          const netKcal = dayTot.kcal - BASAL_KCAL - kcalBurned;
          const hasData = dayTot.kcal > 0 || kcalBurned > 0;
          const isDeficitGoal = hasData && netKcal <= -300;
          const isSurplus = hasData && netKcal >= 300;

          return (
            <Card key={i} className={cn(
              "overflow-hidden transition-all border-2",
              isToday ? "border-primary shadow-lg ring-2 ring-primary/20" : "border-border/50",
              isCompleted && "border-green-400"
            )}>
              <CardHeader className={cn(
                "py-3 px-4",
                isCompleted ? "bg-gradient-to-r from-green-500/15 to-emerald-500/10" :
                isToday ? "bg-primary/8" : "bg-muted/30"
              )}>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleCompleted(i)}
                      className={cn(
                        "h-9 w-9 rounded-lg border-2 flex items-center justify-center transition-all shrink-0",
                        isCompleted ? "border-green-500 bg-green-500 text-white shadow" : "border-muted-foreground/30 hover:border-green-400 bg-background"
                      )}
                    >
                      {isCompleted && <CheckSquare className="h-4 w-4" />}
                    </button>
                    <div>
                      <CardTitle className={cn("text-base font-bold", isToday && "text-primary")}>
                        {d} <span className="text-sm font-normal text-muted-foreground">{format(weekDays[i], "d MMM", { locale: fr })}</span>
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-0.5">
                        {isCompleted && <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">✓ Séance validée</span>}
                        {isToday && !isCompleted && <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Aujourd'hui</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background border">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      <Input
                        type="time"
                        value={sp?.sport_time || ""}
                        onChange={(e) => updateLocalSport(i, { sport_time: e.target.value })}
                        onBlur={(e) => upsertSport(i, { sport_time: e.target.value || null })}
                        className="h-6 w-24 text-xs border-0 p-0 focus-visible:ring-0"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-3 pb-4 space-y-4">
                {/* Programme */}
                <div>
                  <div>
                    <Label className="text-[10px] flex items-center gap-1 mb-1"><Dumbbell className="h-3 w-3" /> Programme</Label>
                    <Textarea
                      placeholder="Ex: Pectoraux + triceps 45min, 15min cardio..."
                      value={sp?.program || ""}
                      onChange={(e) => updateLocalSport(i, { program: e.target.value })}
                      onBlur={(e) => upsertSport(i, { program: e.target.value })}
                      className="min-h-[50px] text-sm resize-none"
                    />
                  </div>
                </div>

              </CardContent>
            </Card>
          );
        })}
      </div>
      </>)}
    </div>
  );
}
