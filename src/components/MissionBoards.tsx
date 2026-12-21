import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Pencil, List, Table2, Check, X, Trophy, Sparkles, Route, CheckSquare, ClipboardPaste, ArrowUpRight } from "lucide-react";
import { parsePastedLines } from "@/lib/tracking";

type Item = { id: string; text: string; detail?: string; color: string; completed?: boolean };
type Board = { id: string; title: string; display: "list" | "table" | "roadmap" | "checklist"; color: string; items: Item[]; sort_order: number };

const COLORS: Record<string, { dot: string; chip: string; row: string; card: string; icon: string }> = {
  amber: {
    dot: "bg-board-amber",
    chip: "bg-board-amber-soft text-card-foreground border-board-amber-border",
    row: "bg-board-amber-soft border-l-board-amber",
    card: "bg-board-amber-soft border-board-amber-border hover:border-board-amber",
    icon: "bg-board-amber text-board-amber-foreground",
  },
  violet: {
    dot: "bg-board-violet",
    chip: "bg-board-violet-soft text-card-foreground border-board-violet-border",
    row: "bg-board-violet-soft border-l-board-violet",
    card: "bg-board-violet-soft border-board-violet-border hover:border-board-violet",
    icon: "bg-board-violet text-board-violet-foreground",
  },
  blue: {
    dot: "bg-board-blue",
    chip: "bg-board-blue-soft text-card-foreground border-board-blue-border",
    row: "bg-board-blue-soft border-l-board-blue",
    card: "bg-board-blue-soft border-board-blue-border hover:border-board-blue",
    icon: "bg-board-blue text-board-blue-foreground",
  },
  emerald: {
    dot: "bg-board-emerald",
    chip: "bg-board-emerald-soft text-card-foreground border-board-emerald-border",
    row: "bg-board-emerald-soft border-l-board-emerald",
    card: "bg-board-emerald-soft border-board-emerald-border hover:border-board-emerald",
    icon: "bg-board-emerald text-board-emerald-foreground",
  },
  rose: {
    dot: "bg-board-rose",
    chip: "bg-board-rose-soft text-card-foreground border-board-rose-border",
    row: "bg-board-rose-soft border-l-board-rose",
    card: "bg-board-rose-soft border-board-rose-border hover:border-board-rose",
    icon: "bg-board-rose text-board-rose-foreground",
  },
};
const COLOR_NAMES = Object.keys(COLORS);
const DISPLAY_LABELS: Record<Board["display"], string> = {
  list: "Liste",
  table: "Tableau",
  roadmap: "Roadmap",
  checklist: "Checklist",
};
const DEFAULT_MISSION = "Atteindre la liberté financière 5–10K$/mois grâce au business — le cabinet n'est qu'un bonus.";
const uid = () => crypto.randomUUID();

function ColorPick({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return <div className="flex gap-1.5">{COLOR_NAMES.map(c => (
    <button key={c} type="button" aria-label={c} onClick={() => onChange(c)}
      className={cn("h-5 w-5 rounded-full", COLORS[c].dot, value === c && "ring-2 ring-offset-2 ring-foreground")} />
  ))}</div>;
}

export function MissionBoards() {
  const { user } = useAuth();
  const [mission, setMission] = useState(DEFAULT_MISSION);
  const [editingMission, setEditingMission] = useState(false);
  const [draft, setDraft] = useState("");
  const [boards, setBoards] = useState<Board[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: m }, { data: b }] = await Promise.all([
        supabase.from("life_mission").select("mission_text").eq("user_id", user.id).maybeSingle(),
        supabase.from("mission_boards").select("*").order("sort_order"),
      ]);
      if (m?.mission_text) setMission(m.mission_text);
      let list = (b || []) as unknown as Board[];
      if (!list.length) {
        const { data: created } = await supabase.from("mission_boards")
          .insert({ user_id: user.id, title: "AFFIRMATION", color: "amber", display: "list", sort_order: 0 }).select().single();
        if (created) list = [created as unknown as Board];
      }
      setBoards(list);
    })();
  }, [user]);

  const saveMission = async () => {
    const v = draft.trim();
    setEditingMission(false);
    if (!v || !user || v === mission) return;
    const prev = mission; setMission(v);
    const { error } = await supabase.from("life_mission").upsert({ user_id: user.id, mission_text: v, updated_at: new Date().toISOString() });
    if (error) { setMission(prev); toast({ title: "Erreur", description: error.message, variant: "destructive" }); }
  };

  const updateBoard = async (id: string, patch: Partial<Board>) => {
    const prev = boards;
    setBoards(bs => bs.map(b => b.id === id ? { ...b, ...patch } : b));
    const { error } = await supabase.from("mission_boards").update({ ...(patch as any), updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { setBoards(prev); toast({ title: "Erreur", description: error.message, variant: "destructive" }); }
  };

  const createBoard = async () => {
    const t = newTitle.trim(); if (!t || !user) return;
    const color = COLOR_NAMES[boards.length % COLOR_NAMES.length];
    const { data, error } = await supabase.from("mission_boards")
      .insert({ user_id: user.id, title: t, color, display: "list", sort_order: boards.length }).select().single();
    if (error) return toast({ title: "Erreur", description: error.message, variant: "destructive" });
    if (!data) return;
    setBoards(bs => [...bs, data as unknown as Board]); setNewTitle(""); setCreating(false); setOpenId(data.id);
  };

  const deleteBoard = async (id: string) => {
    if (!confirm("Supprimer ce bouton et son contenu ?")) return;
    const prev = boards; setBoards(bs => bs.filter(b => b.id !== id)); setOpenId(null);
    const { error } = await supabase.from("mission_boards").delete().eq("id", id);
    if (error) setBoards(prev);
  };

  const open = boards.find(b => b.id === openId) || null;

  return (
    <div className="space-y-8">
      <section aria-labelledby="mission-title" className="rounded-3xl border border-board-amber-border bg-board-amber-soft p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-board-amber text-board-amber-foreground shadow-sm">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p id="mission-title" className="vc-label mb-2 flex items-center gap-1.5 text-card-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Mission de vie
            </p>
            {editingMission ? (
              <div className="space-y-2">
                <Textarea autoFocus aria-label="Mission de vie" value={draft} onChange={e => setDraft(e.target.value)} rows={3}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveMission(); } if (e.key === "Escape") setEditingMission(false); }} />
                <div className="flex gap-2"><Button size="sm" onClick={saveMission}><Check className="mr-1 h-3.5 w-3.5" />Enregistrer</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingMission(false)}>Annuler</Button></div>
              </div>
            ) : (
              <div className="group flex items-start gap-3">
                <p onDoubleClick={() => { setDraft(mission); setEditingMission(true); }} title="Double-cliquez pour modifier"
                  className="cursor-pointer whitespace-pre-wrap text-base font-extrabold leading-relaxed text-card-foreground sm:text-lg">{mission}</p>
                <button aria-label="Modifier la mission" onClick={() => { setDraft(mission); setEditingMission(true); }}
                  className="mt-1 shrink-0 rounded-md p-1 text-card-foreground opacity-60 transition-opacity hover:opacity-100"><Pencil className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="boards-title" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="boards-title" className="text-xl font-extrabold tracking-tight">Mes boutons</h2>
            <p className="mt-1 text-sm text-muted-foreground">Cliquez sur une carte pour lire ou modifier son contenu.</p>
          </div>
          {!creating && <Button onClick={() => setCreating(true)}><Plus className="mr-2 h-4 w-4" />Nouveau bouton</Button>}
        </div>

        {creating && (
          <form className="flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row" onSubmit={e => { e.preventDefault(); createBoard(); }}>
            <Input autoFocus aria-label="Nom du nouveau bouton" value={newTitle} onChange={e => setNewTitle(e.target.value)}
              placeholder="Ex : VISION" onKeyDown={e => { if (e.key === "Escape") setCreating(false); }} />
            <div className="flex gap-2">
              <Button type="submit" disabled={!newTitle.trim()}><Check className="mr-1 h-4 w-4" />Créer</Button>
              <Button type="button" variant="ghost" onClick={() => setCreating(false)}><X className="mr-1 h-4 w-4" />Annuler</Button>
            </div>
          </form>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {boards.map(board => {
            const DisplayIcon = board.display === "checklist" ? CheckSquare : board.display === "roadmap" ? Route : board.display === "table" ? Table2 : List;
            const completed = board.items.filter(item => item.completed).length;
            return (
              <button key={board.id} type="button" aria-label={`Ouvrir ${board.title}`} onClick={() => setOpenId(board.id)}
                className={cn("group flex min-h-44 w-full flex-col rounded-2xl border-2 p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", COLORS[board.color]?.card || COLORS.violet.card)}>
                <div className="flex items-start justify-between gap-3">
                  <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", COLORS[board.color]?.icon || COLORS.violet.icon)}>
                    <DisplayIcon className="h-5 w-5" />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-card-foreground opacity-50 transition-opacity group-hover:opacity-100" />
                </div>
                <h3 className="mt-4 break-words text-lg font-extrabold uppercase leading-snug tracking-wide text-card-foreground">{board.title}</h3>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <span className="rounded-full border bg-card/70 px-2.5 py-1 text-xs font-bold text-card-foreground">{DISPLAY_LABELS[board.display]}</span>
                  <span className="text-xs font-bold text-card-foreground">
                    {board.display === "checklist" ? `${completed} / ${board.items.length} faits` : `${board.items.length} élément${board.items.length > 1 ? "s" : ""}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
      {open && <BoardDialog board={open} onClose={() => setOpenId(null)} onUpdate={p => updateBoard(open.id, p)} onDelete={() => deleteBoard(open.id)} />}
    </div>
  );
}

function BoardDialog({ board, onClose, onUpdate, onDelete }: { board: Board; onClose: () => void; onUpdate: (p: Partial<Board>) => void; onDelete: () => void }) {
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState(""); const [detail, setDetail] = useState(""); const [color, setColor] = useState(board.color);
  const [editItem, setEditItem] = useState<string | null>(null);
  const [title, setTitle] = useState(board.title);
  const [paste, setPaste] = useState(""); const [pasteColor, setPasteColor] = useState(board.color);

  const setItems = (items: Item[]) => onUpdate({ items });
  const add = () => {
    if (!text.trim()) return;
    setItems([...board.items, { id: uid(), text: text.trim(), detail: detail.trim() || undefined, color }]);
    setText(""); setDetail("");
  };
  const patchItem = (id: string, p: Partial<Item>) => setItems(board.items.map(i => i.id === id ? { ...i, ...p } : i));
  const pasteAsList = () => {
    const lines = parsePastedLines(paste);
    if (!lines.length) return;
    setItems([...board.items, ...lines.map(t => ({ id: uid(), text: t, color: pasteColor }))]);
    setPaste("");
  };

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className={cn("h-3 w-3 rounded-full", COLORS[board.color]?.dot)} />
            {edit ? <Input value={title} onChange={e => setTitle(e.target.value)} onBlur={() => title.trim() && onUpdate({ title: title.trim() })} className="h-8" /> : board.title}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2 border-b pb-3">
          <div className="flex flex-wrap rounded-lg border p-0.5">
            <Button size="sm" variant={board.display === "list" ? "default" : "ghost"} className="h-7" onClick={() => onUpdate({ display: "list" })}><List className="h-3.5 w-3.5 mr-1" />Liste</Button>
            <Button size="sm" variant={board.display === "table" ? "default" : "ghost"} className="h-7" onClick={() => onUpdate({ display: "table" })}><Table2 className="h-3.5 w-3.5 mr-1" />Tableau</Button>
            <Button size="sm" variant={board.display === "roadmap" ? "default" : "ghost"} className="h-7" onClick={() => onUpdate({ display: "roadmap" })}><Route className="h-3.5 w-3.5 mr-1" />Roadmap</Button>
            <Button size="sm" variant={board.display === "checklist" ? "default" : "ghost"} className="h-7" onClick={() => onUpdate({ display: "checklist" })}><CheckSquare className="h-3.5 w-3.5 mr-1" />Checklist</Button>
          </div>
          <Button size="sm" variant={edit ? "default" : "outline"} className="h-8" onClick={() => setEdit(!edit)}>
            <Pencil className="h-3.5 w-3.5 mr-1" />{edit ? "Terminer" : "Modifier"}
          </Button>
          {edit && <><span className="text-xs text-muted-foreground ml-2">Couleur du bouton</span><ColorPick value={board.color} onChange={c => onUpdate({ color: c })} />
            <Button size="sm" variant="ghost" className="h-8 ml-auto text-destructive" onClick={onDelete}><Trash2 className="h-3.5 w-3.5 mr-1" />Supprimer</Button></>}
        </div>

        {board.items.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">Rien encore. Cliquez sur « Modifier » pour écrire.</p>}

        {board.display === "checklist" ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{board.items.filter(i => i.completed).length} / {board.items.length} faits</p>
            <ul className="space-y-2">
              {board.items.map(i => (
                <li key={i.id} className={cn("rounded-lg border-l-4 px-4 py-3", COLORS[i.color]?.row)}>
                  {editItem === i.id ? <ItemEditor item={i} onSave={p => { patchItem(i.id, p); setEditItem(null); }} onCancel={() => setEditItem(null)} /> : (
                    <div className="flex items-start gap-3">
                      <Checkbox className="mt-1 shrink-0" aria-label={`Fait : ${i.text}`} checked={Boolean(i.completed)} onCheckedChange={checked => patchItem(i.id, { completed: checked === true })} />
                      <div className="flex-1 min-w-0 break-words">
                        <p className={cn("vc-line-strong whitespace-pre-wrap", i.completed && "line-through text-muted-foreground")}>{i.text}</p>
                        <p className="text-xs text-muted-foreground mt-1">{i.completed ? "Fait" : "Pas fait"}</p>
                        {i.detail && <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{i.detail}</p>}
                      </div>
                      {edit && <ItemActions onEdit={() => setEditItem(i.id)} onDelete={() => setItems(board.items.filter(x => x.id !== i.id))} />}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : board.display === "roadmap" ? (
          <ol className="relative space-y-4 border-l-2 border-border ml-4 pl-6 py-2">
            {board.items.map((i, idx) => (
              <li key={i.id} className="relative min-w-0">
                <span className={cn("absolute -left-10 top-3 flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold", COLORS[i.color]?.chip)}>{idx + 1}</span>
                <div className={cn("rounded-lg border-l-4 px-4 py-3", COLORS[i.color]?.row)}>
                  {editItem === i.id ? <ItemEditor item={i} onSave={p => { patchItem(i.id, p); setEditItem(null); }} onCancel={() => setEditItem(null)} /> : (
                    <div className="flex items-start gap-2">
                      <div className="flex-1 min-w-0 break-words"><p className="vc-line-strong whitespace-pre-wrap">{i.text}</p>{i.detail && <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{i.detail}</p>}</div>
                      {edit && <ItemActions onEdit={() => setEditItem(i.id)} onDelete={() => setItems(board.items.filter(x => x.id !== i.id))} />}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : board.display === "list" ? (
          <ul className="space-y-2">
            {board.items.map(i => (
              <li key={i.id} className={cn("rounded-lg border-l-4 px-4 py-3", COLORS[i.color]?.row)}>
                {editItem === i.id ? <ItemEditor item={i} onSave={p => { patchItem(i.id, p); setEditItem(null); }} onCancel={() => setEditItem(null)} /> : (
                  <div className="flex items-start gap-2">
                    <div className="flex-1"><p className="vc-line-strong text-base whitespace-pre-wrap">{i.text}</p>{i.detail && <p className="text-sm text-muted-foreground mt-0.5 whitespace-pre-wrap">{i.detail}</p>}</div>
                    {edit && <ItemActions onEdit={() => setEditItem(i.id)} onDelete={() => setItems(board.items.filter(x => x.id !== i.id))} />}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : board.items.length > 0 && (
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted"><tr><th className="text-left px-3 py-2 w-8">#</th><th className="text-left px-3 py-2">Élément</th><th className="text-left px-3 py-2">Détail</th>{edit && <th className="w-20" />}</tr></thead>
              <tbody>{board.items.map((i, idx) => (
                <tr key={i.id} className={cn("border-t border-l-4", COLORS[i.color]?.row)}>
                  {editItem === i.id ? <td colSpan={4} className="p-3"><ItemEditor item={i} onSave={p => { patchItem(i.id, p); setEditItem(null); }} onCancel={() => setEditItem(null)} /></td> : <>
                    <td className="px-3 py-2 text-muted-foreground tabular-nums">{idx + 1}</td>
                    <td className="px-3 py-2 vc-line-strong whitespace-pre-wrap">{i.text}</td>
                    <td className="px-3 py-2 text-muted-foreground whitespace-pre-wrap">{i.detail}</td>
                    {edit && <td className="px-2"><ItemActions onEdit={() => setEditItem(i.id)} onDelete={() => setItems(board.items.filter(x => x.id !== i.id))} /></td>}
                  </>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}

        {edit && (<>
          <div className="rounded-lg border border-dashed p-3 space-y-2">
            <Input value={text} onChange={e => setText(e.target.value)} placeholder="Ex : Je suis discipliné et constant" onKeyDown={e => e.key === "Enter" && add()} />
            <Input value={detail} onChange={e => setDetail(e.target.value)} placeholder="Détail (optionnel)" onKeyDown={e => e.key === "Enter" && add()} />
            <div className="flex items-center justify-between"><ColorPick value={color} onChange={setColor} /><Button size="sm" onClick={add}><Plus className="h-3.5 w-3.5 mr-1" />Ajouter</Button></div>
          </div>
          <div className="rounded-lg border border-dashed p-3 space-y-2">
            <p className="vc-label text-muted-foreground">Coller un texte</p>
            <Textarea value={paste} onChange={e => setPaste(e.target.value)} rows={5}
              placeholder="Collez votre texte ici — chaque ligne devient un élément de la liste" />
            <div className="flex items-center justify-between gap-2">
              <ColorPick value={pasteColor} onChange={setPasteColor} />
              <Button size="sm" variant="outline" onClick={pasteAsList} disabled={!paste.trim()}>
                <ClipboardPaste className="h-3.5 w-3.5 mr-1" />Coller comme liste
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Les tirets, puces et numéros en début de ligne sont retirés automatiquement.</p>
          </div>
        </>)}
      </DialogContent>
    </Dialog>
  );
}

function ItemActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return <div className="flex gap-1 shrink-0">
    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onEdit} aria-label="Modifier"><Pencil className="h-3.5 w-3.5" /></Button>
    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={onDelete} aria-label="Supprimer"><Trash2 className="h-3.5 w-3.5" /></Button>
  </div>;
}

function ItemEditor({ item, onSave, onCancel }: { item: Item; onSave: (p: Partial<Item>) => void; onCancel: () => void }) {
  const [t, setT] = useState(item.text); const [d, setD] = useState(item.detail || ""); const [c, setC] = useState(item.color);
  return <div className="space-y-2">
    <Input value={t} onChange={e => setT(e.target.value)} autoFocus />
    <Input value={d} onChange={e => setD(e.target.value)} placeholder="Détail" />
    <div className="flex items-center justify-between"><ColorPick value={c} onChange={setC} />
      <div className="flex gap-1"><Button size="sm" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button size="sm" onClick={() => t.trim() && onSave({ text: t.trim(), detail: d.trim() || undefined, color: c })}>OK</Button></div></div>
  </div>;
}
