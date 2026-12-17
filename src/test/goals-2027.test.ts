import { describe, expect, it } from "vitest";
import {
  createInitialGoals2027,
  getGoals2027Progress,
  updateGoal2027Node,
} from "@/lib/goals-2027";

describe("Goals 2027 checklist", () => {
  it("starts with all seven supplied domains and top priorities first", () => {
    const sections = createInitialGoals2027();
    expect(sections).toHaveLength(7);
    expect(sections[0].id).toBe("top-priorities");
    expect(sections[0].title).toBe("TOP PRIORITÉS DE L’ANNÉE");
    expect(sections.find((section) => section.id === "islam")?.items[0].children).toHaveLength(6);
  });

  it("counts parent goals and every nested objective in section and year progress", () => {
    const sections = createInitialGoals2027();
    const progress = getGoals2027Progress(sections);
    const topProgress = getGoals2027Progress([sections[0]]);
    expect(progress.total).toBeGreaterThan(50);
    expect(topProgress.total).toBe(9);
    expect(getGoals2027Progress(updateGoal2027Node(sections, "top-debts-cnss", { completed: true }))).toEqual({
      ...progress,
      completed: 1,
    });
  });

  it("updates a nested item without changing the source checklist", () => {
    const original = createInitialGoals2027();
    const updated = updateGoal2027Node(original, "top-cabinet-sale", {
      completed: true,
      completedAt: "2027-11-14",
      note: "Préparer les documents de vente",
    });
    const originalChild = original[0].items[2].children?.[1];
    const updatedChild = updated[0].items[2].children?.[1];

    expect(originalChild).toMatchObject({ completed: false, note: "", completedAt: "" });
    expect(updatedChild).toMatchObject({
      completed: true,
      note: "Préparer les documents de vente",
      completedAt: "2027-11-14",
    });
  });
});