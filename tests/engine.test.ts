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

  it("leaves a clean check untouched and charges only if a later mistake causes rewrites", () => {
    const clean = applyEffects(createState("rabbit_pavilion"), { clues: ["r1_manual"], sanity: -36 });
    expect(clean.sanity).toBe(50);
    for (const s of [clean, { ...clean, anchorCharges: 0 }, { ...clean, sanity: 29, clues: [] }]) {
      const result = activateAnchor(s, CLUES);
      expect(result.ok).toBe(true);
      expect(result.state).toBe(s);
      expect(result.detected).toBe(0);
    }
    const wrong = solvePuzzle(clean, STORY, STORY.rabbit_pavilion, "A|B").state;
    const checked = activateAnchor(wrong, CLUES);
    expect(checked.detected).toBe(1);
    expect(checked.state.anchorCharges).toBe(2);
    expect(checked.state.shift?.inkUsed).toBe(true);
  });

  it("allows free reviews at zero ink even after a phase change, until the next scene", () => {
    const s = applyEffects(createState("rabbit_pavilion"), {
      clues: ["r1_manual", "r2_rabbit"], sanity: -55, anchorCharges: -2,
    });
    const first = activateAnchor(s, CLUES).state;
    expect(first.anchorCharges).toBe(0);
    expect(activateAnchor(first, CLUES).state).toBe(first);
    const wrong = solvePuzzle(deactivateAnchor(first), STORY, STORY.rabbit_pavilion, "A|B").state;
    expect(wrong.sanity).toBeLessThan(30);
    const review = activateAnchor(wrong, CLUES);
    expect(review).toEqual({ ok: true, detected: 0, state: { ...wrong, anchorActive: true } });
    expect(review.state.detectedTamperCount).toBe(2);
    const next = moveTo(review.state, STORY, "rabbit_exit");
    expect(activateAnchor(next, CLUES)).toEqual({ ok: false, state: next, detected: 0 });
    const refilled = activateAnchor(applyEffects(next, { anchorCharges: 1 }), CLUES);
    expect(refilled.state.anchorCharges).toBe(0);
    expect(refilled.state.detectedTamperCount).toBe(4);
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
    const specialChoice = STORY.drink_sealed.choices!.find((c) => c.to === "drink_ticket")!;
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
