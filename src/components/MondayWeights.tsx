import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { Scale, TrendingDown, TrendingUp } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { HideButton } from "@/components/SectionHide";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { weeklyWeightRows, type WeightLog } from "@/lib/weekly-weight";

export function MondayWeights({ onHide }: { onHide?: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [weeks, setWeeks] = useState(8);
  const queryKey = ["weight_logs", user?.id];

  const { data: logs = [], isLoading } = useQuery({
    queryKey,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("weight_logs").select("log_date, weight_kg").eq("user_id", user!.id).order("log_date", { ascending: false }).limit(500);
      if (error) throw error;
      return (data || []) as WeightLog[];
    },
  });

  const save = async (monday: string, raw: string) => {
    if (!user) return;
    const value = raw.trim() === "" ? null : Number(raw.replace(",", "."));
    const current = logs.find((l) => l.log_date === monday);
    if (value === null ? !current : Number(current?.weight_kg) === value) return;
    if (value !== null && (!Number.isFinite(value) || value < 30 || value > 300)) {
      toast({ title: "Poids invalide", description: "Entrez un poids en kg, par exemple 93,4.", variant: "destructive" });
      return;
    }
    const previous = logs;
    const others = logs.filter((l) => l.log_date !== monday);
    queryClient.setQueryData(queryKey, value === null ? others : [...others, { log_date: monday, weight_kg: value }]);
    const { error } = value === null
      ? await supabase.from("weight_logs").delete().eq("user_id", user.id).eq("log_date", monday)
      : await supabase.from("weight_logs").upsert({ user_id: user.id, log_date: monday, weight_kg: value }, { onConflict: "user_id,log_date" });
    if (error) {
      queryClient.setQueryData(queryKey, previous);
      toast({ title: "Enregistrement impossible", description: error.message, variant: "destructive" });
    }
  };

  const rows = weeklyWeightRows(new Date(), weeks, logs);
  const chart = weeklyWeightRows(new Date(), 52, logs).filter((r) => r.weight !== null).reverse()
    .map((r) => ({ label: format(parseISO(r.monday), "d MMM", { locale: fr }), poids: r.weight }));

  return (
    <Card className="overflow-hidden border-2 border-board-blue-border">
      <CardHeader className="bg-board-blue-soft py-3">
        <CardTitle className="flex items-center gap-2 text-base font-extrabold text-card-foreground">
          <Scale className="h-4 w-4" /> Mon poids chaque lundi
          {onHide && <HideButton label="Mon poids chaque lundi" onClick={onHide} className="ml-auto bg-card text-card-foreground" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5 p-4 lg:grid-cols-2">
        <div>
          {isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : (
            <ul className="space-y-1.5">
              {rows.map((row, i) => (
                <li key={row.monday} className={cn("flex items-center gap-3 rounded-lg border px-3 py-2", i === 0 && "border-2 border-primary bg-primary/5")}>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold capitalize">{format(parseISO(row.monday), "EEEE d MMMM yyyy", { locale: fr })}</p>
                    {i === 0 && <p className="text-xs font-semibold text-primary">Cette semaine</p>}
                  </div>
                  {row.delta !== null && (
                    <span className={cn("flex items-center gap-1 text-xs font-bold tabular-nums", row.delta <= 0 ? "text-board-emerald" : "text-destructive")}>
                      {row.delta <= 0 ? <TrendingDown className="h-3.5 w-3.5" /> : <TrendingUp className="h-3.5 w-3.5" />}
                      {row.delta > 0 ? "+" : ""}{row.delta.toLocaleString("fr-FR")} kg
                    </span>
                  )}
                  <Input
                    key={`${row.monday}-${row.weight ?? ""}`}
                    aria-label={`Poids du ${format(parseISO(row.monday), "EEEE d MMMM yyyy", { locale: fr })}`}
                    inputMode="decimal" placeholder="— kg" defaultValue={row.weight ?? ""}
                    className="h-9 w-24 text-right font-bold tabular-nums"
                    onBlur={(e) => save(row.monday, e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.currentTarget.value = String(row.weight ?? ""); e.currentTarget.blur(); } }}
                  />
                </li>
              ))}
            </ul>
          )}
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => setWeeks((w) => w + 8)}>Voir les lundis précédents</Button>
        </div>
        <div className="min-h-[220px]">
          {chart.length >= 2 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chart} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`${v} kg`, "Poids"]} />
                <Line type="monotone" dataKey="poids" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="flex h-full items-center justify-center rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              La courbe apparaîtra dès que deux lundis seront remplis.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
