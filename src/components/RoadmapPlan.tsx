import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { EditableText } from "@/components/EditableText";
import { HideButton } from "@/components/SectionHide";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { BOARD_COLORS, BOARD_COLOR_NAMES } from "@/lib/board-colors";
import { planProgress, togglePlanItem, updatePlanSection, type PlanSection } from "@/lib/plans";

type Props = {
  planKey: string;
  initial: () => PlanSection[];
  title: string;
  description?: string;
  gridClassName?: string;
  newSectionLabel?: string;
  onHide?: () => void;
};

export function RoadmapPlan({ planKey, initial, title, description, gridClassName = "md:grid-cols-2", newSectionLabel = "Ajouter une étape", onHide }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["user_plan", planKey, user?.id];
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());

  const { data: sections, isLoading, isError } = useQuery({
    queryKey,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_plans").select("sections").eq("user_id", user!.id).eq("plan_key", planKey).maybeSingle();
      if (error) throw error;
      return (data?.sections as unknown as PlanSection[]) ?? initial();
    },
  });

  const change = (next: PlanSection[]) => {
    if (!user) return;
    queryClient.setQueryData(queryKey, next);
    saveQueue.current = saveQueue.current.then(async () => {
      const { error } = await supabase.from("user_plans").upsert(
        { user_id: user.id, plan_key: planKey, sections: next as any, updated_at: new Date().toISOString() },
        { onConflict: "user_id,plan_key" },
      );
      if (error) {
        toast({ title: "Enregistrement impossible", description: error.message, variant: "destructive" });
        queryClient.invalidateQueries({ queryKey });
      }
    });
  };

  if (isLoading || !sections) {
    return <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">{isError ? "Impossible de charger la feuille de route." : "Chargement…"}</div>;
  }

  const progress = planProgress(sections);
  const patch = (id: string, fn: (s: PlanSection) => PlanSection) => change(updatePlanSection(sections, id, fn));
  const addSection = () => change([...sections, { id: crypto.randomUUID(), title: "Nouvelle étape", subtitle: "", items: [] }]);

  return (
    <section aria-label={title} className="space-y-4">
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm font-bold tabular-nums">{progress.done} / {progress.total} faits · {progress.percent} %</p>
            {onHide && <HideButton label={title} onClick={onHide} />}
          </div>
        </div>
        <Progress value={progress.percent} className="mt-3 h-2.5" aria-label={`Progression ${title}`} />
        <p className="mt-2 text-xs text-muted-foreground">Cochez ce qui est fait. Double-cliquez sur un texte pour le modifier.</p>
      </div>

      <div className={cn("grid gap-4", gridClassName)}>
        {sections.map((s, index) => {
          const color = BOARD_COLORS[BOARD_COLOR_NAMES[index % BOARD_COLOR_NAMES.length]];
          const done = s.items.filter((i) => i.done).length;
          return (
            <article key={s.id} aria-label={s.title} className={cn("flex flex-col rounded-2xl border-2 p-4 text-card-foreground shadow-sm", color.card)}>
              <header className="flex items-start gap-3">
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold", color.icon)}>
                  {s.items.length > 0 && done === s.items.length ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="flex text-base font-extrabold leading-snug">
                    <EditableText value={s.title} onSave={(v) => patch(s.id, (x) => ({ ...x, title: v }))} inputClassName="text-base font-extrabold" className="break-words" />
                  </h3>
                  <p className="flex text-sm font-semibold opacity-80">
                    <EditableText value={s.subtitle || ""} onSave={(v) => patch(s.id, (x) => ({ ...x, subtitle: v }))} className="break-words">
                      {s.subtitle || <span className="italic opacity-70">Ajouter une période ou un objectif</span>}
                    </EditableText>
                  </p>
                </div>
                <span className="shrink-0 rounded-full border bg-card/70 px-2 py-0.5 text-xs font-bold tabular-nums">{done} / {s.items.length}</span>
                <button type="button" aria-label={`Supprimer l’étape ${s.title}`} className="shrink-0 rounded-md p-1 opacity-50 hover:opacity-100"
                  onClick={() => { if (confirm(`Supprimer « ${s.title} » et ses lignes ?`)) change(sections.filter((x) => x.id !== s.id)); }}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </header>

              <ul className="mt-3 space-y-1.5">
                {s.items.map((item) => (
                  <li key={item.id} className="group flex items-start gap-2.5 rounded-lg bg-card/70 px-3 py-2">
                    <Checkbox className="mt-0.5 shrink-0" aria-label={`Fait : ${item.text}`} checked={item.done}
                      onCheckedChange={() => change(togglePlanItem(sections, s.id, item.id))} />
                    <div className={cn("flex min-w-0 flex-1 text-sm font-semibold leading-snug", item.done && "text-muted-foreground line-through")}>
                      <EditableText value={item.text} className="break-words"
                        onSave={(v) => patch(s.id, (x) => ({ ...x, items: x.items.map((i) => (i.id === item.id ? { ...i, text: v } : i)) }))} />
                    </div>
                    <button type="button" aria-label={`Supprimer : ${item.text}`} className="shrink-0 rounded p-0.5 opacity-40 hover:opacity-100"
                      onClick={() => patch(s.id, (x) => ({ ...x, items: x.items.filter((i) => i.id !== item.id) }))}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <AddLine label={`Ajouter une ligne dans ${s.title}`}
                onAdd={(text) => patch(s.id, (x) => ({ ...x, items: [...x.items, { id: crypto.randomUUID(), text, done: false }] }))} />
            </article>
          );
        })}
      </div>

      <Button variant="outline" onClick={addSection}><Plus className="mr-2 h-4 w-4" />{newSectionLabel}</Button>
    </section>
  );
}

function AddLine({ label, onAdd }: { label: string; onAdd: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form className="mt-3 flex gap-2 pt-1" onSubmit={(e) => { e.preventDefault(); const v = text.trim(); if (!v) return; onAdd(v); setText(""); }}>
      <Input aria-label={label} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ajouter une ligne…" className="h-8 bg-card text-sm text-card-foreground" />
      <Button type="submit" size="sm" variant="secondary" className="h-8 shrink-0" disabled={!text.trim()} aria-label="Ajouter"><Plus className="h-4 w-4" /></Button>
    </form>
  );
}
