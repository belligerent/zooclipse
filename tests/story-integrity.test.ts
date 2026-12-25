import { describe, expect, it } from "vitest";
import { CLUES, ENDINGS, START_NODE, STORY, TARGET_SCOPE } from "@/lib/story";

describe("story integrity (vertical slice)", () => {
  it("contains exact 24 clues (8 dynamic + 16 static) and 12 endings", () => {
    expect(Object.keys(CLUES)).toHaveLength(TARGET_SCOPE.clues);
    expect(Object.values(CLUES).filter((c) => c.tamperable)).toHaveLength(8);
    expect(Object.keys(ENDINGS)).toHaveLength(TARGET_SCOPE.endings);
  });

  it("has no broken node references", () => {
    for (const [id, node] of Object.entries(STORY)) {
      if (node.next) {
        expect(STORY[node.next], `node ${id}.next -> ${node.next}`).toBeDefined();
      }
      for (const c of node.choices ?? []) {
        expect(STORY[c.to], `node ${id}.choice.to -> ${c.to}`).toBeDefined();
        for (const clue of c.effects?.clues ?? []) {
          expect(CLUES[clue], `clue ${clue}`).toBeDefined();
        }
      }
      for (const clue of node.enter?.clues ?? []) {
        expect(CLUES[clue], `enter clue ${clue}`).toBeDefined();
      }
      if (node.puzzle) {
        expect(
          STORY[node.puzzle.successTo],
          `node ${id}.puzzle.successTo -> ${node.puzzle.successTo}`,
        ).toBeDefined();
      }
      if (node.ending) {
        expect(ENDINGS[node.ending], `node ${id}.ending -> ${node.ending}`).toBeDefined();
      }
    }
  });

  it("keeps all slice nodes reachable from start (excluding forced eclipse_loss)", () => {
    const visited = new Set<string>();
    const queue = [START_NODE];
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const node = STORY[id];
      if (node.next) queue.push(node.next);
      for (const c of node.choices ?? []) queue.push(c.to);
      if (node.puzzle) queue.push(node.puzzle.successTo);
    }
    const unreachable = Object.keys(STORY).filter(
      (id) => !visited.has(id) && id !== "end_eclipse_loss",
    );
    expect(unreachable).toEqual([]);
  });
});
