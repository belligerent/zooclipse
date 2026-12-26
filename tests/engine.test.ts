import { describe, expect, it } from "vitest";
import {
  activateAnchor,
  applyEffects,
  choose,
  createState,
  deactivateAnchor,
  failureOf,
  isChoiceAvailable,
  moveTo,
  normalizeSpotDiff,
  solvePuzzle,
} from "@/lib/engine";
import { CLUES, START_NODE, STORY } from "@/lib/story";

describe("zooclipse engine", () => {
  it("activates anchor, detects tampered rules, and clears on node move", () => {
    let s = createState(START_NODE);
    s = applyEffects(s, { clues: ["r1_manual", "r2_rabbit"], sanity: -55 });
    expect(s.sanity).toBe(31);
    const res = activateAnchor(s, CLUES);
    expect(res.ok).toBe(true);
    expect(res.detected).toBe(2);
    expect(res.state.anchorActive).toBe(true);
    expect(res.state.anchorCharges).toBe(2);
    expect(res.state.detectedTamperCount).toBe(2);

    const moved = moveTo(res.state, STORY, "desk_manual");
    expect(moved.anchorActive).toBe(false);

    const manualOff = deactivateAnchor(res.state);
    expect(manualOff.anchorActive).toBe(false);
  });

  it("supports spot-diff puzzle regardless of selection order", () => {
    expect(normalizeSpotDiff("D | B")).toBe("B|D");
    const s = moveTo(createState(START_NODE), STORY, "rabbit_pavilion", { free: true });
    const bad = solvePuzzle(s, STORY, STORY.rabbit_pavilion, "A|B");
    expect(bad.ok).toBe(false);
    expect(bad.state.sanity).toBe(s.sanity - 8);

    const good = solvePuzzle(s, STORY, STORY.rabbit_pavilion, "D|B");
    expect(good.ok).toBe(true);
    expect(good.state.nodeId).toBe("rabbit_exit");
    expect(good.state.flags.solved_p2_slice).toBe(true);
  });

  it("gates the drink shop ticket until anyEnding is true", () => {
    const s = moveTo(createState(START_NODE), STORY, "drink_sealed", { free: true });
    const specialChoice = STORY.drink_sealed.choices!.find((c) => c.special)!;
    expect(isChoiceAvailable(s, specialChoice, { anyEnding: false })).toBe(false);
    expect(isChoiceAvailable(s, specialChoice, { anyEnding: true })).toBe(true);
    expect(() => choose(s, STORY, specialChoice, { anyEnding: false })).toThrow();
    const after = choose(s, STORY, specialChoice, { anyEnding: true });
    expect(after.nodeId).toBe("drink_ticket");
    expect(after.clues).toContain("aquarium_ticket");
    expect(after.flags.mirror_route).toBe(true);
  });

  it("requires remaining anchor charges to escape fullmoon step", () => {
    const base = moveTo(
      applyEffects(createState(START_NODE), { clues: ["map_dash"], sanity: -50 }),
      STORY,
      "rabbit_fullmoon_step",
      { free: true },
    );
    const escapeChoice = STORY.rabbit_fullmoon_step.choices!.find(
      (c) => c.to === "rabbit_pavilion",
    )!;
    const depleted = { ...base, anchorCharges: 0 };
    expect(isChoiceAvailable(depleted, escapeChoice)).toBe(false);
    expect(isChoiceAvailable(base, escapeChoice)).toBe(true);

    const escaped = choose(base, STORY, escapeChoice);
    expect(escaped.nodeId).toBe("rabbit_pavilion");
    expect(escaped.anchorCharges).toBe(base.anchorCharges - 1);
    expect(escaped.sanity).toBe(base.sanity + 17);
  });

  it("triggers eclipse_loss when sanity reaches 0", () => {
    const s = applyEffects(createState(START_NODE), { sanity: -200 });
    expect(s.sanity).toBe(0);
    expect(failureOf(s)).toBe("end_eclipse_loss");
  });
});
