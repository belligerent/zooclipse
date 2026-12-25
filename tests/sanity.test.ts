import { describe, expect, it } from "vitest";
import { contentStage, moonGlyph, sanityClass, sanityLevel, sanityState } from "@/lib/sanity";

describe("sanity moon-phase system", () => {
  it("maps thresholds to moon phases", () => {
    expect(sanityState(100).phase).toBe("crescent");
    expect(sanityState(75).phase).toBe("crescent");
    expect(sanityState(74).phase).toBe("quarter");
    expect(sanityState(50).phase).toBe("quarter");
    expect(sanityState(49).phase).toBe("gibbous");
    expect(sanityState(30).phase).toBe("gibbous");
    expect(sanityState(29).phase).toBe("full");
    expect(sanityState(15).phase).toBe("full");
    expect(sanityState(14).phase).toBe("blood");
    expect(sanityState(1).phase).toBe("blood");
    expect(sanityState(0).phase).toBe("eclipse");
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
    expect(moonGlyph("eclipse")).toBe("🌑");
  });
});
