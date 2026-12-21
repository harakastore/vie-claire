import { useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addDays, format, isValid, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarCheck, ChevronLeft, ChevronRight, Check, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { HiddenBar, HideButton, useHiddenSections } from "@/components/SectionHide";
import { toast } from "@/hooks/use-toast";
import { createInitialGoals2027, type Goal2027Section } from "@/lib/goals-2027";
import { checkSunday, mergeSundayEntries, sundayEntries, sundayOfWeek, type SundayReview, type SundayStats } from "@/lib/sunday-check";
import { cn } from "@/lib/utils";

export default function SundayCheck() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const raw = params.get("sunday");
  const date = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) && isValid(parseISO(raw)) ? parseISO(raw) : new Date();
  const sunday = sundayOfWeek(date);
  const tab = params.get("tab") === "stats" ? "stats" : "review";
  const hidden = useHiddenSections("sunday-check");
  const client = useQueryClient();
  const table = () => supabase.from("sunday_reviews" as any) as any;
  const key = ["sunday-review", user?.id, sunday, 2027];
  const statsKey = ["sunday-stats", user?.id, 2027];
  const latest = useRef<SundayReview | null>(null);
  const plan = useQuery({ queryKey: ["sunday-source", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("goals_2027_plan").select("sections").eq("user_id", user!.id).maybeSingle();
    if (error) throw error;
    return data ? data.sections as unknown as Goal2027Section[] : createInitialGoals2027();
  }});
  const review = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => {
    const { data, error } = await table().select("sunday,goal_year,reviewed,entries").eq("user_id", user!.id).eq("sunday", sunday).eq("goal_year", 2027).maybeSingle();
    if (error) throw error;
    return (data ?? { sunday, goal_year: 2027, reviewed: false, entries: [] }) as SundayReview;
  }});
  const stats = useQuery({ queryKey: statsKey, enabled: !!user, queryFn: async () => {
    const { data, error } = await (supabase.rpc as any)("sunday_check_stats", { p_year: 2027 });
    if (error) throw error;
    return data as SundayStats;
  }});
  const mutation = useMutation({
    scope: { id: `sunday-save-${user?.id}` },
    mutationFn: async (next: SundayReview) => {
      const { error } = await table().upsert({ ...next, user_id: user!.id }, { onConflict: "user_id,sunday,goal_year" });
      if (error) throw error;
    },
    onSuccess: () => { client.invalidateQueries({ queryKey: statsKey }); },
    onError: (_error, next) => {
      if (latest.current === next) client.invalidateQueries({ queryKey: ["sunday-review", user?.id, next.sunday, 2027] });
      toast({ title: "Bilan non enregistré", description: "La connexion a échoué. Réessayez votre dernière modification.", variant: "destructive" });
    },
  });
  const entries = mergeSundayEntries(sundayEntries(plan.data ?? []), review.data?.entries ?? []);
  const advanced = entries.filter(e => e.advanced).length;
  const save = (nextEntries = entries) => {
    const next: SundayReview = { sunday, goal_year: 2027, reviewed: true, entries: nextEntries };
    latest.current = next;
    client.setQueryData(key, next);
    mutation.mutate(next);
  };
  const changeDate = (value: Date) => setParams(p => { p.set("sunday", sundayOfWeek(value)); return p; });
  const loading = plan.isLoading || review.isLoading;
  const groups = [...new Set(entries.map(e => e.section))];
  const weeks = stats.data?.weeks ?? [];
  const objectiveStats = new Map((stats.data?.objectives ?? []).map(o => [o.id, o]));
  const chart = weeks.map(w => ({ ...w, label: format(parseISO(w.sunday), "dd/MM"), percent: w.total ? Math.round(w.advanced / w.total * 100) : 0 }));
  const ranked = [...entries].sort((a,b) => (objectiveStats.get(a.id)?.advanced ?? 0) - (objectiveStats.get(b.id)?.advanced ?? 0));
  return <div className="space-y-6">
    <PageHeader title="Sunday check" description="Chaque dimanche, cochez les objectifs 2027 sur lesquels vous avez avancé cette semaine." />
    <Card className="border-2 border-board-violet-border bg-board-violet-soft"><CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5 pb-5">
      <div><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Bilan du dimanche</p><h2 className="text-xl font-extrabold capitalize">{format(parseISO(sunday), "EEEE d MMMM yyyy", { locale: fr })}</h2><p className="text-sm mt-1">Du {format(addDays(parseISO(sunday), -6), "d MMM", { locale: fr })} au {format(parseISO(sunday), "d MMM", { locale: fr })} · Objectifs 2027</p></div>
      <div className="flex flex-wrap items-center gap-2"><Button variant="outline" aria-label="Dimanche précédent" onClick={() => changeDate(addDays(parseISO(sunday), -7))}><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" onClick={() => changeDate(new Date())}>Cette semaine</Button><Button variant="outline" aria-label="Dimanche suivant" onClick={() => changeDate(addDays(parseISO(sunday), 7))}><ChevronRight className="h-4 w-4" /></Button><Input className="w-40" type="date" aria-label="Date du bilan" value={sunday} onChange={e => { if (e.target.value && isValid(parseISO(e.target.value))) changeDate(parseISO(e.target.value)); }} /></div>
    </CardContent></Card>
    <Tabs value={tab} onValueChange={v => setParams(p => { p.set("tab", v); return p; })}>
      <TabsList><TabsTrigger value="review"><CalendarCheck className="mr-2 h-4 w-4" />Bilan de la semaine</TabsTrigger><TabsTrigger value="stats"><TrendingUp className="mr-2 h-4 w-4" />Suivi des avancées</TabsTrigger></TabsList>
      <TabsContent value="review" className="space-y-4 mt-5">
        {loading ? <p role="status">Chargement des objectifs…</p> : plan.isError || review.isError ? <Card><CardContent className="pt-5"><p>Impossible de charger le bilan.</p><Button variant="outline" onClick={() => { plan.refetch(); review.refetch(); }}>Réessayer</Button></CardContent></Card> : <>
          <Card><CardContent className="pt-5 space-y-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-extrabold">{advanced} / {entries.length} objectifs avancés cette semaine</p><p className="text-sm text-muted-foreground">Une coche signifie « j’ai avancé », pas « objectif terminé ». Chaque dimanche garde ses propres coches.</p></div><Button onClick={() => save()} disabled={mutation.isPending}><Check className="mr-2 h-4 w-4" />{review.data?.reviewed ? "Bilan enregistré" : "Valider le bilan"}</Button></div><Progress value={entries.length ? advanced / entries.length * 100 : 0} /><p role="status" className="text-xs text-muted-foreground">{mutation.isPending ? "Enregistrement…" : review.data?.reviewed ? "Bilan sauvegardé automatiquement. Vous pouvez encore le corriger." : "Bilan non renseigné. Validez même si vous n’avez avancé sur aucun objectif."}</p></CardContent></Card>
          {groups.map((group,i) => <Card key={group} className={cn("overflow-hidden border-2", i % 2 ? "border-board-blue-border" : "border-board-violet-border")}><CardHeader className={cn("py-3", i % 2 ? "bg-board-blue-soft" : "bg-board-violet-soft")}><CardTitle className="flex items-center justify-between gap-3 text-base font-extrabold">{group}<HideButton label={group} onClick={() => hidden.toggle(group)} /></CardTitle></CardHeader><CardContent className="p-3">{hidden.isHidden(group) ? <HiddenBar label={group} onClick={() => hidden.toggle(group)} /> : <div className="space-y-2">{entries.filter(e => e.section === group).map(e => <label key={e.id} className={cn("flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors", e.depth > 0 && "ml-4 border-l-4", e.advanced ? "bg-board-emerald-soft border-board-emerald-border" : "bg-card")}><Checkbox aria-label={`Avancé : ${e.text}`} checked={e.advanced} onCheckedChange={v => save(checkSunday(entries, e.id, v === true))} className="mt-0.5" /><span className="min-w-0 break-words text-sm font-semibold">{e.text}</span></label>)}</div>}</CardContent></Card>)}
        </>}
      </TabsContent>
      <TabsContent value="stats" className="space-y-5 mt-5">
        {stats.isLoading ? <p role="status">Chargement du suivi…</p> : stats.isError ? <Card><CardContent className="pt-5"><p>Impossible de charger le suivi.</p><Button variant="outline" onClick={() => stats.refetch()}>Réessayer</Button></CardContent></Card> : <>
          <div className="grid gap-3 sm:grid-cols-3">{[["Bilans renseignés",weeks.length],["Objectifs avec avancées",entries.filter(e => (objectiveStats.get(e.id)?.advanced ?? 0) > 0).length],["Objectifs sans avancée", entries.filter(e => (objectiveStats.get(e.id)?.reviewed ?? 0) > 0 && !objectiveStats.get(e.id)?.advanced).length]].map(([label,value]) => <Card key={label}><CardContent className="pt-5"><p className="text-sm font-semibold text-muted-foreground">{label}</p><p className="text-3xl font-extrabold mt-2">{value}</p></CardContent></Card>)}</div>
          <Card><CardHeader><CardTitle className="text-lg">Évolution par semaine</CardTitle><p className="text-sm text-muted-foreground">Part des objectifs sur lesquels vous avez avancé. Les dimanches non renseignés ne sont pas comptés comme des échecs.</p></CardHeader><CardContent>{chart.length ? <div className="h-64" aria-label="Graphique des avancées hebdomadaires"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis domain={[0,100]} unit="%" /><Tooltip labelFormatter={(_,payload) => payload?.[0]?.payload?.sunday ?? ""} formatter={(value: number) => [`${value} %`, "Objectifs avancés"]} /><Bar isAnimationActive={false} dataKey="percent" fill="hsl(var(--board-violet))" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer></div> : <p className="py-8 text-center text-muted-foreground">Validez votre premier bilan pour voir votre évolution.</p>}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-lg">Où avancer davantage ?</CardTitle><p className="text-sm text-muted-foreground">Les objectifs les moins travaillés apparaissent en premier. Le taux porte sur leurs bilans renseignés, pas sur leur réalisation annuelle.</p></CardHeader><CardContent className="space-y-3">{ranked.map(e => { const s = objectiveStats.get(e.id); const count = s?.advanced ?? 0; const total = s?.reviewed ?? 0; return <div key={e.id} className={cn("rounded-lg border p-3", total && !count ? "bg-board-amber-soft border-board-amber-border" : count ? "bg-board-emerald-soft border-board-emerald-border" : "bg-card")}><p className="text-xs text-muted-foreground font-bold">{e.section}</p><p className="text-sm font-bold mt-1">{e.text}</p><div className="mt-2 flex flex-wrap justify-between gap-2 text-xs"><span>{total ? `${count} semaine${count > 1 ? "s" : ""} avec avancée / ${total} bilan${total > 1 ? "s" : ""}` : "Pas encore évalué"}</span><span>{s?.last_advanced ? `Dernière avancée : ${format(parseISO(s.last_advanced), "dd/MM/yyyy")}` : total ? "Aucune avancée cochée" : ""}</span></div><Progress className="mt-2 h-1.5" value={total ? count / total * 100 : 0} /></div>; })}</CardContent></Card>
          {weeks.length > 0 && <Card><CardHeader><CardTitle className="text-lg">Historique des dimanches</CardTitle></CardHeader><CardContent className="flex flex-wrap gap-2">{[...weeks].reverse().map(w => <Button variant="outline" key={w.sunday} onClick={() => setParams(p => { p.set("sunday",w.sunday); p.set("tab","review"); return p; })}>{format(parseISO(w.sunday), "dd/MM/yyyy")} · {w.advanced}/{w.total}</Button>)}</CardContent></Card>}
        </>}
      </TabsContent>
    </Tabs>
  </div>;
}
