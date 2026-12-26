import { describe, expect, it } from "vitest";
import { contentStage, moonGlyph, sanityClass, sanityLevel, sanityState } from "@/lib/sanity";

describe("sanity moon-phase system", () => {
  it("maps thresholds to moon phases and unified labels", () => {
    expect(sanityState(100)).toMatchObject({ phase: "crescent", label: "新月" });
    expect(sanityState(75)).toMatchObject({ phase: "crescent", label: "新月" });
    expect(sanityState(74)).toMatchObject({ phase: "quarter", label: "上弦月" });
    expect(sanityState(50)).toMatchObject({ phase: "quarter", label: "上弦月" });
    expect(sanityState(49)).toMatchObject({ phase: "gibbous", label: "盈凸月" });
    expect(sanityState(30)).toMatchObject({ phase: "gibbous", label: "盈凸月" });
    expect(sanityState(29)).toMatchObject({ phase: "full", label: "满月" });
    expect(sanityState(15)).toMatchObject({ phase: "full", label: "满月" });
    expect(sanityState(14)).toMatchObject({ phase: "blood", label: "赤月过曝" });
    expect(sanityState(1)).toMatchObject({ phase: "blood", label: "赤月过曝" });
    expect(sanityState(0)).toMatchObject({ phase: "eclipse", label: "银潮吞没" });
  });

  it("forces clear contentStage when anchor is active", () => {
    expect(contentStage(20, false)).toBe("corrupted");
    expect(contentStage(20, true)).toBe("clear");
    expect(contentStage(40, false)).toBe("warped");
    expect(contentStage(40, true)).toBe("clear");
    expect(contentStage(60, false)).toBe("clear");
  });

  it("returns expected classes and glyphs", () => {
    expect(sanityClass(90, false)).toBe("");
    expect(sanityClass(40, false)).toBe("moon-gibbous");
    expect(sanityClass(10, true)).toBe("moon-anchored");
    expect(sanityLevel(0)).toBe(5);
    expect(moonGlyph("crescent")).toBe("🌑");
    expect(moonGlyph("eclipse")).toBe("⚪");
  });
});
