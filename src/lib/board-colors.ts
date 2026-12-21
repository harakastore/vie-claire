export type BoardColor = { dot: string; chip: string; row: string; card: string; icon: string };
export const BOARD_COLORS: Record<string, BoardColor> = {
  amber: {
    dot: "bg-board-amber",
    chip: "bg-board-amber-soft text-card-foreground border-board-amber-border",
    row: "bg-board-amber-soft border-l-board-amber",
    card: "bg-board-amber-soft border-board-amber-border hover:border-board-amber",
    icon: "bg-board-amber text-board-amber-foreground",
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
  violet: {
    dot: "bg-board-violet",
    chip: "bg-board-violet-soft text-card-foreground border-board-violet-border",
    row: "bg-board-violet-soft border-l-board-violet",
    card: "bg-board-violet-soft border-board-violet-border hover:border-board-violet",
    icon: "bg-board-violet text-board-violet-foreground",
  },
  teal: {
    dot: "bg-board-teal",
    chip: "bg-board-teal-soft text-card-foreground border-board-teal-border",
    row: "bg-board-teal-soft border-l-board-teal",
    card: "bg-board-teal-soft border-board-teal-border hover:border-board-teal",
    icon: "bg-board-teal text-board-teal-foreground",
  },
  orange: {
    dot: "bg-board-orange",
    chip: "bg-board-orange-soft text-card-foreground border-board-orange-border",
    row: "bg-board-orange-soft border-l-board-orange",
    card: "bg-board-orange-soft border-board-orange-border hover:border-board-orange",
    icon: "bg-board-orange text-board-orange-foreground",
  },
  indigo: {
    dot: "bg-board-indigo",
    chip: "bg-board-indigo-soft text-card-foreground border-board-indigo-border",
    row: "bg-board-indigo-soft border-l-board-indigo",
    card: "bg-board-indigo-soft border-board-indigo-border hover:border-board-indigo",
    icon: "bg-board-indigo text-board-indigo-foreground",
  },
};
export const BOARD_COLOR_NAMES = Object.keys(BOARD_COLORS);
