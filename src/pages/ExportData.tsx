import { useState } from "react";
import { format } from "date-fns";
import { Download, FileSpreadsheet, Loader2, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { deliverFile } from "@/lib/download";
import { buildSheets, loadPlatformData, sheetsToBlob } from "@/lib/export-excel";

type Ready = { blob: Blob; fileName: string; sheets: { name: string; count: number }[] };

export default function ExportData() {
  const { user } = useAuth();
  const [preparing, setPreparing] = useState(false);
  const [ready, setReady] = useState<Ready | null>(null);

  const prepare = async () => {
    if (!user) return;
    setPreparing(true);
    try {
      const sheets = buildSheets(await loadPlatformData(user.id));
      const blob = await sheetsToBlob(sheets);
      setReady({
        blob: new Blob([blob], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
        fileName: `precision-export-${format(new Date(), "yyyy-MM-dd")}.xlsx`,
        sheets: sheets.map((s) => ({ name: s.name, count: s.rows.length })),
      });
    } catch (e: any) {
      toast({ title: "Export impossible", description: e?.message || "Réessayez dans un instant.", variant: "destructive" });
    }
    setPreparing(false);
  };

  const totalRows = ready?.sheets.reduce((a, s) => a + s.count, 0) ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Export Excel" description="Téléchargez toutes les données de la plateforme dans un seul fichier Excel, une feuille par section." />

      <Card className="border-2 border-board-emerald-border bg-board-emerald-soft">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-board-emerald text-board-emerald-foreground"><FileSpreadsheet className="h-6 w-6" /></span>
            <div className="text-card-foreground">
              <p className="text-lg font-extrabold">{ready ? "Votre fichier est prêt" : "Toutes vos données, bien rangées"}</p>
              <p className="mt-1 text-sm">
                {ready
                  ? `${ready.sheets.length} feuilles · ${totalRows} lignes · ${ready.fileName}`
                  : "Finances, crédits, objectifs, tâches, discipline, responsabilités, boutons, cabinet, sport, poids, apprentissage et historique."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ready && (
              <Button size="lg" onClick={() => deliverFile(ready.blob, ready.fileName)}>
                <Download className="mr-2 h-4 w-4" />Télécharger le fichier Excel
              </Button>
            )}
            <Button size="lg" variant={ready ? "outline" : "default"} onClick={prepare} disabled={preparing}>
              {preparing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : ready ? <RefreshCw className="mr-2 h-4 w-4" /> : <FileSpreadsheet className="mr-2 h-4 w-4" />}
              {preparing ? "Préparation…" : ready ? "Actualiser" : "Préparer l’export"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {ready && (
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-3 text-base font-extrabold">Contenu du fichier</h2>
            <ul className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {ready.sheets.map((s) => (
                <li key={s.name} className="flex items-center justify-between gap-3 border-b border-border/60 py-1.5 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="tabular-nums text-muted-foreground">{s.count} ligne{s.count > 1 ? "s" : ""}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
