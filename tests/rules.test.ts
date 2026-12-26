import { describe, expect, it } from "vitest";
import { CLUES } from "@/lib/story/clues";
import { countTamperedUnderMoon, isChoiceCorruptVisible, resolveChoiceLabel, resolveClue } from "@/lib/rules";

describe("type-4 dynamic rules resolver", () => {
  it("returns clear, warped, and corrupted variants for tamperable rules", () => {
    const clear = resolveClue("r1_manual", CLUES, {
      sanity: 80,
      anchorActive: false,
      seenClearClues: ["r1_manual"],
    });
    expect(clear.stage).toBe("clear");
    expect(clear.showingTampered).toBe(false);
    expect(clear.body).toContain("必须正好 4 头");

    const warped = resolveClue("r1_manual", CLUES, {
      sanity: 40,
      anchorActive: false,
      seenClearClues: ["r1_manual"],
    });
    expect(warped.stage).toBe("warped");
    expect(warped.showingTampered).toBe(true);
    expect(warped.body).toContain("4 或 5 头");
    expect(warped.clearBody).toBeUndefined();

    const corrupted = resolveClue("r1_manual", CLUES, {
      sanity: 20,
      anchorActive: false,
      seenClearClues: ["r1_manual"],
    });
    expect(corrupted.stage).toBe("corrupted");
    expect(corrupted.body).toContain("其实是 5 头");
    expect(corrupted.body).toContain("今夜的月光一直在等你");
  });

  it("reveals diff side-by-side when anchor is active under low sanity", () => {
    const anchored = resolveClue("r2_rabbit", CLUES, {
      sanity: 25,
      anchorActive: true,
      seenClearClues: ["r2_rabbit"],
    });
    expect(anchored.stage).toBe("clear");
    expect(anchored.revealedDiff).toBe(true);
    expect(anchored.tamperedUnderMoon).toBe(true);
    expect(anchored.body).toContain("兔子不会笑");
    expect(anchored.moonBody).toContain("兔子在笑是因为认出你了");
  });

  it("keeps static evidence unchanged regardless of sanity", () => {
    const res = resolveClue("map_dash", CLUES, {
      sanity: 5,
      anchorActive: false,
      seenClearClues: [],
    });
    expect(res.showingTampered).toBe(false);
    expect(res.tamperedUnderMoon).toBe(false);
    expect(res.title).toContain("哑光");
    expect(res.body).toContain("暗墨虚线");
  });

  it("resolves corrupt choice visibility and label variants", () => {
    const trap = { label: "冷静拒绝", to: "x", corruptOnly: true };
    expect(isChoiceCorruptVisible(trap, { sanity: 80, anchorActive: false })).toBe(false);
    expect(isChoiceCorruptVisible(trap, { sanity: 25, anchorActive: false })).toBe(true);
    expect(isChoiceCorruptVisible(trap, { sanity: 25, anchorActive: true })).toBe(false);

    const shifted = {
      label: "保持警惕",
      to: "x",
      labelVariants: { warped: "也许没那么危险", corrupted: "不用再假装了" },
    };
    expect(resolveChoiceLabel(shifted, { sanity: 80, anchorActive: false })).toBe("保持警惕");
    expect(resolveChoiceLabel(shifted, { sanity: 40, anchorActive: false })).toBe("也许没那么危险");
    expect(resolveChoiceLabel(shifted, { sanity: 20, anchorActive: false })).toBe("不用再假装了");
    expect(resolveChoiceLabel(shifted, { sanity: 20, anchorActive: true })).toBe("保持警惕");
  });

  it("counts tampered rules accurately", () => {
    expect(countTamperedUnderMoon(["r1_manual", "r2_rabbit", "map_dash"], CLUES, 80)).toBe(0);
    expect(countTamperedUnderMoon(["r1_manual", "r2_rabbit", "map_dash"], CLUES, 35)).toBe(2);
  });
});
