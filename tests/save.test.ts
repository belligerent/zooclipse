import { afterEach, describe, expect, it, vi } from "vitest";
import { activateAnchor, applyEffects, createState, deactivateAnchor } from "@/lib/engine";
import { award, clearAuto, readAlbum, readSaves, saveAuto, saveManual } from "@/lib/save";
import { CLUES, STORY } from "@/lib/story";

describe("hidden achievements", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the name in the archive until the player reads it", () => {
    expect(STORY.office_lunar.text.join("")).not.toContain("月女士");
    expect(CLUES.lunar_folder.body).toContain("月女士");
  });

  it("records discovery once across saves without unlocking any ending", () => {
    const data = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    } });
    const state = applyEffects(createState("office_lunar"), { clues: ["lunar_folder"] });
    saveAuto(state, "封水档案");
    expect(data.has("zooclipse.achievements.v1")).toBe(false);
    expect(award(["moon_lady"])).toEqual(["moon_lady"]);
    expect(readSaves().auto?.state).toEqual(state);
    clearAuto();
    expect(award(["moon_lady"])).toEqual([]);
    expect(readAlbum()).toEqual([]);
  });
});

describe("preview save compatibility", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps paid reviews across auto and manual saves, including an active legacy save", () => {
    let data = "";
    vi.stubGlobal("window", { localStorage: {
      getItem: () => data,
      setItem: (_key: string, value: string) => { data = value; },
    } });
    const s = applyEffects(createState("desk_manual"), { clues: ["r1_manual"], sanity: -45, anchorCharges: -2 });
    const paid = activateAnchor(s, CLUES).state;
    saveAuto(deactivateAnchor(paid), "已松开");
    saveManual(0, { ...paid, anchorCalibrated: undefined }, "旧档仍握住");
    const book = readSaves();
    for (const slot of [book.auto, book.manual[0]]) {
      const review = activateAnchor(deactivateAnchor(slot!.state), CLUES);
      expect(review).toEqual({ ok: true, state: paid, detected: 0 });
    }
  });

  it.each([
    ["rabbit_mirror_preview", "rabbit_exit"],
    ["desk_special_preview", "desk_door"],
  ])("restores %s at its original fork without granting the real ticket", (preview, fork) => {
    const state = applyEffects(createState(fork), {
      clues: ["map_dash", "aquarium_ticket"], flags: ["mirror_route", "started"], sanity: -20,
    });
    state.visited.push(preview);
    let data = "";
    vi.stubGlobal("window", { localStorage: {
      getItem: () => data,
      setItem: (_key: string, value: string) => { data = value; },
    } });
    saveManual(0, { ...state, nodeId: preview }, "旧预告");
    saveAuto(state, "已从预告返回");
    const book = readSaves();
    for (const slot of [book.manual[0], book.auto]) {
      expect(slot?.nodeTitle).toBe(STORY[fork].title);
      expect(slot?.state).toEqual({
        ...state, visited: [fork], flags: { started: true },
        clues: ["map_dash"], seenClearClues: ["map_dash"],
      });
    }
    const current = { ...state, nodeId: "drink_ticket", visited: ["drink_sealed", "drink_ticket"] };
    saveAuto(current, "新票");
    expect(readSaves().auto?.state).toEqual(current);
  });
});
