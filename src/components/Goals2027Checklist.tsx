import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, EyeOff, LoaderCircle, Medal, NotebookPen, RotateCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  createInitialGoals2027,
  getGoals2027Progress,
  updateGoal2027Node,
  type Goal2027Node,
  type Goal2027Section,
} from "@/lib/goals-2027";

function localDateString() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function GoalItem({ node, depth = 0, onUpdate }: {
  node: Goal2027Node;
  depth?: number;
  onUpdate: (id: string, patch: Partial<Pick<Goal2027Node, "completed" | "note" | "completedAt">>) => void;
}) {
  const [noteDraft, setNoteDraft] = useState(node.note);
  const childProgress = node.children ? getGoals2027Progress([{ id: node.id, title: node.text, items: node.children }]) : null;

  useEffect(() => setNoteDraft(node.note), [node.id, node.note]);

  return (
    <div className={cn(
      "min-w-0 rounded-lg border px-3 py-2.5 text-card-foreground transition-colors",
      depth > 0 && "ml-3 border-l-2 border-l-amber-300/70 dark:border-l-amber-700",
      node.completed ? "border-amber-300/70 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/25" : "border-border/70 bg-card",
    )}>
      <div className="flex min-w-0 items-start gap-2.5">
        <Checkbox
          className="mt-0.5 shrink-0 border-foreground/50 data-[state=checked]:border-amber-500 data-[state=checked]:bg-amber-500"
          aria-label={`Fait : ${node.text}`}
          checked={node.completed}
          onCheckedChange={(checked) => {
            const completed = checked === true;
            onUpdate(node.id, { completed, completedAt: completed ? node.completedAt || localDateString() : "" });
          }}
        />
        <p className={cn("vc-line-strong min-w-0 flex-1 whitespace-pre-wrap break-words", node.completed && "text-muted-foreground line-through")}>
          {node.text}
        </p>
        {childProgress && childProgress.total > 0 && (
          <span className="shrink-0 rounded-full border border-amber-300/70 px-2 py-0.5 text-[10px] font-bold tabular-nums text-amber-800 dark:border-amber-800 dark:text-amber-300">
            {childProgress.completed}/{childProgress.total}
          </span>
        )}
      </div>

      <details className="group/meta ml-7 mt-1.5">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-muted-foreground marker:hidden hover:text-foreground [&::-webkit-details-marker]:hidden">
          <NotebookPen className="h-3 w-3" />
          Note et date
          {(node.note || node.completedAt) && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-label="Informations renseignées" />}
          <ChevronDown className="h-3 w-3 transition-transform group-open/meta:rotate-180" />
        </summary>
        <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px]">
          <Textarea
            aria-label={`Note : ${node.text}`}
            value={noteDraft}
            onChange={(event) => setNoteDraft(event.target.value)}
            onBlur={() => {
              if (noteDraft !== node.note) onUpdate(node.id, { note: noteDraft });
            }}
            placeholder="Ajouter une note…"
            rows={2}
            className="min-h-[58px] resize-y bg-background text-sm"
          />
          <label className="space-y-1 text-xs font-semibold text-muted-foreground">
            <span>Date de réalisation</span>
            <Input
              aria-label={`Date de réalisation : ${node.text}`}
              type="date"
              value={node.completedAt}
              onChange={(event) => onUpdate(node.id, { completedAt: event.target.value })}
              className="h-9 bg-background text-sm"
            />
          </label>
        </div>
      </details>

      {node.children && node.children.length > 0 && (
        <div className="mt-2.5 space-y-2 border-l border-amber-300/70 pl-2.5 dark:border-amber-800">
          {node.children.map((child) => <GoalItem key={child.id} node={child} depth={depth + 1} onUpdate={onUpdate} />)}
        </div>
      )}
    </div>
  );
}

export function Goals2027Checklist({ onHide }: { onHide?: () => void }) {
  const { user } = useAuth();
  const initial = createInitialGoals2027();
  const [sections, setSections] = useState<Goal2027Section[]>(initial);
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ "top-priorities": true });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const sectionsRef = useRef<Goal2027Section[]>(initial);
  const savedSectionsRef = useRef<Goal2027Section[]>(initial);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setLoadError(false);

    const table = supabase.from("goals_2027_plan" as any) as any;
    const load = async () => {
      try {
        let { data, error } = await table.select("sections").eq("user_id", user.id).maybeSingle();
        if (error) throw error;

        if (!data) {
          const defaults = createInitialGoals2027();
          const inserted = await table.insert({ user_id: user.id, sections: defaults }).select("sections").single();
          if (inserted.error?.code === "23505") {
            const reread = await table.select("sections").eq("user_id", user.id).maybeSingle();
            if (reread.error) throw reread.error;
            data = reread.data;
          } else if (inserted.error) {
            throw inserted.error;
          } else {
            data = inserted.data;
          }
        }

        const loaded = Array.isArray(data?.sections) ? data.sections as Goal2027Section[] : createInitialGoals2027();
        if (!active) return;
        sectionsRef.current = loaded;
        savedSectionsRef.current = loaded;
        saveQueueRef.current = Promise.resolve();
        setSections(loaded);
      } catch (error) {
        if (!active) return;
        console.error("Impossible de charger Suivi goals 2027", error);
        setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => { active = false; };
  }, [user, retry]);

  const persistUpdate = (id: string, patch: Partial<Pick<Goal2027Node, "completed" | "note" | "completedAt">>) => {
    if (!user || loading || loadError) return;
    const next = updateGoal2027Node(sectionsRef.current, id, patch);
    sectionsRef.current = next;
    setSections(next);

    saveQueueRef.current = saveQueueRef.current.catch(() => undefined).then(async () => {
      const { error } = await (supabase.from("goals_2027_plan" as any) as any).upsert({
        user_id: user.id,
        sections: next,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        toast({ title: "Modification non enregistrée", description: "Vérifiez votre connexion puis réessayez.", variant: "destructive" });
        if (sectionsRef.current === next) {
          sectionsRef.current = savedSectionsRef.current;
          setSections(savedSectionsRef.current);
        }
        return;
      }
      savedSectionsRef.current = next;
    });
  };

  const overall = getGoals2027Progress(sections);
  const visibleSections = selectedDomain === "all" ? sections : sections.filter((section) => section.id === selectedDomain);
  const completionPercent = overall.total ? Math.round((overall.completed / overall.total) * 100) : 0;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-amber-400/50 bg-gradient-to-br from-zinc-950 via-zinc-900 to-stone-950 p-4 text-white shadow-md sm:p-6">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="relative space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/10 text-amber-300">
              <Medal className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">Discipline · vision annuelle</p>
              <h2 className="mt-1 text-lg font-black tracking-tight sm:text-xl">Suivi goals 2027</h2>
              <p className="mt-1 text-xs font-medium text-stone-300">Une étape après l’autre. Gardez le cap.</p>
            </div>
          </div>
          {onHide && (
            <Button size="sm" variant="ghost" className="h-8 shrink-0 text-stone-300 hover:bg-white/10 hover:text-white" aria-label="Masquer Suivi goals 2027" title="Masquer Suivi goals 2027" onClick={onHide}>
              <EyeOff className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="rounded-xl border border-amber-300/30 bg-black/20 p-3.5 sm:p-4">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <span className="text-sm font-extrabold text-amber-100">Progression de l’année</span>
            <span className="text-sm font-black tabular-nums text-amber-300">{overall.completed} / {overall.total} · {completionPercent}%</span>
          </div>
          <Progress value={completionPercent} className="h-2.5 bg-white/15 [&>div]:bg-amber-400" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs font-bold text-stone-200">
            Filtrer par domaine
            <Select value={selectedDomain} onValueChange={(value) => {
              setSelectedDomain(value);
              if (value !== "all") setExpanded((current) => ({ ...current, [value]: true }));
            }}>
              <SelectTrigger aria-label="Filtrer par domaine" className="h-9 w-[min(70vw,260px)] border-white/20 bg-white/10 text-white [&>svg]:text-stone-300">
                <SelectValue placeholder="Tous les domaines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les domaines</SelectItem>
                {sections.map((section) => <SelectItem key={section.id} value={section.id}>{section.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
          {selectedDomain !== "all" && (
            <Button variant="ghost" size="sm" className="h-8 text-xs text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => setSelectedDomain("all")}>
              Effacer le filtre
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-5 text-sm text-stone-300">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Chargement de votre checklist…
          </div>
        ) : loadError ? (
          <div className="rounded-xl border border-rose-300/30 bg-rose-950/40 p-4 text-sm text-rose-100">
            <p>La checklist n’a pas pu être chargée. Votre progression n’a pas été modifiée.</p>
            <Button variant="outline" size="sm" className="mt-3 border-rose-200/30 bg-transparent text-rose-50 hover:bg-rose-100/10" onClick={() => setRetry((value) => value + 1)}>
              <RotateCw className="mr-2 h-3.5 w-3.5" /> Réessayer
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleSections.map((section) => {
              const progress = getGoals2027Progress([section]);
              const percent = progress.total ? Math.round((progress.completed / progress.total) * 100) : 0;
              const isPriority = section.id === "top-priorities";
              const isExpanded = Boolean(expanded[section.id]);

              return (
                <article key={section.id} className={cn(
                  "overflow-hidden rounded-xl border transition-colors",
                  isPriority ? "border-amber-300/70 bg-amber-300/[0.08]" : "border-white/15 bg-white/[0.045]",
                )}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? "Réduire" : "Afficher"} ${section.title}`}
                    onClick={() => setExpanded((current) => ({ ...current, [section.id]: !current[section.id] }))}
                    className="flex w-full items-center gap-3 p-3 text-left hover:bg-white/[0.04] sm:p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-300/25 bg-amber-300/10 text-amber-300">
                      {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black tracking-wide text-white">{section.title}</span>
                        {isPriority && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-zinc-950">Priorité n°1</span>}
                      </span>
                      <span className="mt-1.5 flex items-center gap-2">
                        <Progress value={percent} className="h-1.5 flex-1 bg-white/15 [&>div]:bg-amber-400" />
                        <span className="shrink-0 text-[10px] font-bold tabular-nums text-stone-300">{progress.completed}/{progress.total}</span>
                      </span>
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="space-y-2.5 border-t border-white/10 p-3 sm:p-4">
                      {section.items.map((node) => <GoalItem key={node.id} node={node} onUpdate={persistUpdate} />)}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}