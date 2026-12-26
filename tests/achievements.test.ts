import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ACHIEVEMENTS, earnedFromAlbum, earnedInShift, GROUPS, IDS } from "@/lib/achievements";
import { activateAnchor, choose, createState, deactivateAnchor, isChoiceVisible, moveTo, solvePuzzle } from "@/lib/engine";
import { award, readAchievements, readAlbum, recordRuleView, saveManual, syncAchievements, unlockEnding } from "@/lib/save";
import { CLUES, ENDINGS, START_NODE, STORY } from "@/lib/story";
import type { EndingKey, GameState } from "@/lib/types";

const start = () => moveTo(createState(START_NODE), STORY, START_NODE, { free: true });
const toBooth = [
  "desk_manual", "desk_monitor", "desk_door", "rabbit_entry", "rabbit_bench",
  "rabbit_pavilion", "rabbit_exit", "elephant_entry", "elephant_report", "elephant_log",
  "drink_shop", "drink_sealed", "drink_ticket", "guard_booth",
];
const toLion = ["guard_phone", "guard_scrap", "guard_pipe", "guard_exit", "lion_entry",
  "lion_camera", "lion_archive", "lion_quiz"];
const office = ["lion_roar", "office_door", "office_lamp", "office_warm", "office_sofa",
  "office_lunar", "office_signature", "desk_confront", "office_assemble", "office_rule", "office_dispatch"];
const dawn = ["office_watch", "end_dawn"];

function walk(s: GameState, path: string[]) {
  for (const id of path) {
    const n = STORY[s.nodeId];
    if (n.puzzle?.successTo === id) s = solvePuzzle(s, STORY, n, n.puzzle.answer).state;
    else if (n.next === id) s = moveTo(s, STORY, id);
    else {
      const c = n.choices?.find(c => c.to === id && isChoiceVisible(s, c));
      if (!c) throw new Error(`${s.nodeId} → ${id}`);
      s = choose(s, STORY, c, { anyEnding: true });
    }
    expect(s.sanity, id).toBeGreaterThan(0);
  }
  return s;
}

describe("night shift archives", () => {
  const data = new Map<string, string>();
  beforeEach(() => {
    data.clear();
    vi.stubGlobal("window", { localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps six collections and twelve sealed entries", () => {
    const entries = Object.values(ACHIEVEMENTS);
    expect(GROUPS.map(g => entries.filter(x => x.group === g).length)).toEqual([6, 8, 6, 6, 6, 4]);
    expect(entries.filter(x => x.hint)).toHaveLength(12);
    expect(ACHIEVEMENTS.moon_lady.note).toBe("原来，祂们是这样称呼她的。");
  });

  it("counts only the first calibration in each scene toward ink achievements", () => {
    let s = walk(start(), ["desk_manual"]);
    s = { ...s, sanity: 42 };
    for (let i = 0; i < 3; i++) s = deactivateAnchor(activateAnchor(s, CLUES).state);
    expect(s.detectedTamperCount).toBe(1);
    expect(s.anchorCharges).toBe(2);
    expect(earnedInShift(s)).toContain("ink");
    expect(earnedInShift(s)).not.toContain("dry");
    expect(earnedInShift({ ...s, clues: [...s.clues, "handwriting"] })).not.toContain("writing");
    for (const node of ["desk_monitor", "desk_door"]) {
      s = activateAnchor(moveTo(s, STORY, node), CLUES).state;
    }
    expect(earnedInShift(s)).toContain("dry");
    expect(earnedInShift(s)).not.toContain("proof");
    const booth = walk(start(), toBooth);
    expect(earnedInShift(activateAnchor({ ...booth, sanity: 29 }, CLUES).state)).toContain("proof");
  });

  it("requires three observed versions of the same rule", () => {
    expect(recordRuleView("r1_manual", "clear")).toBe(false);
    expect(recordRuleView("r2_rabbit", "warped")).toBe(false);
    expect(recordRuleView("r1_manual", "corrupted")).toBe(false);
    expect(recordRuleView("r1_manual", "warped")).toBe(true);
  });

  it("can earn a clean shift and separates bad answers, undo, and ink expenses", () => {
    const lion = walk(start(), [...toBooth, ...toLion]);
    const ok = walk(lion, [...office, ...dawn]);
    expect(earnedInShift(ok)).toEqual(expect.arrayContaining(["math", "trust", "perfect", "refill"]));
    const wrong = solvePuzzle(lion, STORY, STORY.lion_quiz, "5").state;
    const retry = walk({ ...lion, shift: wrong.shift, undoCount: 1 }, [...office, ...dawn]);
    expect(earnedInShift(retry)).not.toContain("math");
    expect(earnedInShift(retry)).not.toContain("perfect");
    expect(earnedInShift(retry)).toContain("trust");
    const door = walk(activateAnchor({ ...lion, sanity: 49 }, CLUES).state, ["lion_roar", "office_door"]);
    const failed = solvePuzzle(door, STORY, STORY.office_door, "1111").state;
    const after = walk(failed, [...office.slice(2), ...dawn]);
    expect(earnedInShift(after)).not.toContain("trust");
    expect(earnedInShift(after)).not.toContain("perfect");
  });

  it("awards the full notebook and actual lock only after following both routes", () => {
    const s = walk(start(), [...toBooth, ...toLion, ...office, "office_exit", "aquarium_entry",
      "mirror_steps", "mirror_chen", "mirror_jellyfish", "mirror_sweep", "mirror_valve",
      "mirror_pact", "dome_archive", "dome_timeline", "dome_unlock", "dome_switch",
      "dome_calibrate", "dome_dark", "dome_exit", "eclipse_zenith"]);
    expect(earnedInShift(s)).toEqual(expect.arrayContaining(["clues", "rule", "ticket", "sweep", "two", "timeline"]));
    expect(earnedInShift(s)).not.toContain("pact");
    const end = walk(s, ["eclipse_together", "eclipse_voice", "eclipse_memory", "eclipse_roster",
      "eclipse_orders", "eclipse_call", "eclipse_return", "end_co_eclipse"]);
    expect(earnedInShift(end)).toEqual(expect.arrayContaining(["pact", "breakfast", "call"]));
  });

  it("accepts living movement from red moon but rejects fatal moves and direct previews", () => {
    expect(earnedInShift(walk({ ...start(), sanity: 14 }, ["desk_manual"]))).toContain("survive");
    expect(earnedInShift(moveTo({ ...start(), sanity: 1 }, STORY, "office_lunar"))).not.toContain("survive");
    expect(earnedInShift(moveTo(createState("start"), STORY, "eclipse_memory", { free: true }))).toEqual([]);
  });

  it("preserves old name timestamps and backfills only proven milestones", () => {
    data.set("zooclipse.achievements.v1", JSON.stringify({ moon_lady: 123 }));
    const s = walk(start(), [...toBooth, ...toLion, ...office]);
    saveManual(0, { ...s, shift: undefined }, "旧档");
    unlockEnding("dawn");
    const records = syncAchievements();
    expect(records.moon_lady).toBe(123);
    expect(records.dawn).toBeTruthy();
    expect(records.rule).toBeTruthy();
    expect(records.math).toBeUndefined();
    expect(records.trust).toBeUndefined();
    expect(records.perfect).toBeUndefined();
    expect(award(["moon_lady", "rule"])).toEqual([]);
    expect(readAlbum()).toEqual(["dawn"]);
  });

  it("awards the last file once even when co-eclipse came first", () => {
    for (const key of Object.keys(ENDINGS) as EndingKey[]) unlockEnding(key);
    expect(earnedFromAlbum(readAlbum())).toEqual(expect.arrayContaining(["truths", "album"]));
    syncAchievements();
    award(IDS.filter(id => id !== "moon_lady"));
    expect(readAchievements().final).toBeUndefined();
    expect(award(["moon_lady"])).toEqual(["moon_lady", "final"]);
    expect(award(IDS)).toEqual([]);
    expect(Object.keys(readAchievements())).toHaveLength(36);
  });
});
