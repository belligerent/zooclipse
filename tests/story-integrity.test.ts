import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "@/lib/achievements";
import {
  activateAnchor, choose, createState, failureOf, isChoiceAvailable,
  isChoiceVisible, meetsCondition, moveTo, solvePuzzle,
} from "@/lib/engine";
import { routeOf } from "@/lib/route";
import { resolveClue } from "@/lib/rules";
import { contentStage, sanityState } from "@/lib/sanity";
import { CLUES, ENDINGS, START_NODE, STORY, TARGET_SCOPE } from "@/lib/story";
import type { GameState } from "@/lib/types";

const answers: Record<string, string> = {
  rabbit_pavilion: "B|D",
  lion_quiz: "4",
  office_door: "0115",
  office_assemble: "hour|dark|curtain|roar|name",
  dome_timeline: "moon|pool|lunar|shift|whistle",
  eclipse_orders: "B",
};

function followPath(targets: string[], anyEnding = false, initial?: GameState): GameState {
  let state = initial ?? moveTo(createState(START_NODE), STORY, START_NODE, { free: true });
  for (const target of targets) {
    expect(failureOf(state), `SAN exhausted at ${state.nodeId}`).toBeNull();
    const node = STORY[state.nodeId];
    if (node.puzzle?.successTo === target) {
      const result = solvePuzzle(state, STORY, node, answers[node.id]);
      expect(result.ok).toBe(true);
      state = result.state;
      continue;
    }
    if (node.next === target) {
      state = moveTo(state, STORY, target);
      continue;
    }
    const choice = node.choices?.find((c) => c.to === target && isChoiceVisible(state, c));
    if (!choice) {
      throw new Error(`No transition from ${state.nodeId} to ${target}`);
    }
    state = choose(state, STORY, choice, { anyEnding });
  }
  return state;
}

describe("story integrity", () => {
  it("keeps choice hints free of outcome labels and mechanical spoilers", () => {
    for (const node of Object.values(STORY)) {
      for (const choice of node.choices ?? []) {
        const text = [choice.hint, choice.lockedHint].join(" ");
        expect(text, node.id).not.toMatch(/理智|SAN|档位|篡改|诱导|隐藏|分支|结局|解锁|校准次数|满月线|月蚀线|水镜线/);
      }
    }
  });

  it("keeps the plate time legible without dating it before the inspection", () => {
    const time = STORY.office_door.puzzle!.answer.replace(/^(\d{2})/, "$1:");
    for (const text of [STORY.desk_monitor.text.join(""), CLUES.monitor_clip.body]) {
      expect(text).toContain(time);
      expect(text).not.toMatch(/三年前|3 年前|卡死|林月/);
    }
    expect(STORY.lion_camera.text.join("")).toContain("三年前");
    expect(STORY.guard_phone.text.join("")).toMatch(/蜡筒.*前年/);
  });

  it("keeps the viewing box in the duty room and the counter at the lion enclosure", () => {
    for (const text of [STORY.lion_quiz.text, ENDINGS.fifth_lion.text]) {
      expect(text.join("")).toContain("观兽窗");
      expect(text.join("")).toContain("计数盘");
      expect(text.join("")).not.toContain("观片匣");
    }
    expect(ENDINGS.eclipse_loss.text.join("")).toContain("观片匣第三格");
  });

  it("contains exact 24 clues (8 dynamic + 16 static) and 12 endings", () => {
    expect(Object.keys(CLUES)).toHaveLength(TARGET_SCOPE.clues);
    expect(Object.values(CLUES).filter((c) => c.tamperable)).toHaveLength(8);
    expect(Object.keys(ENDINGS)).toHaveLength(TARGET_SCOPE.endings);
  });

  it("has no broken node references", () => {
    for (const [id, node] of Object.entries(STORY)) {
      expect(node.id).toBe(id);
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
        if (node.puzzle.failTo) expect(STORY[node.puzzle.failTo]).toBeDefined();
        for (const clue of node.puzzle.successEffects?.clues ?? []) {
          expect(CLUES[clue]).toBeDefined();
        }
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

  it("keeps every node reachable from start (excluding forced eclipse_loss)", () => {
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
      if (node.puzzle?.failTo) queue.push(node.puzzle.failTo);
    }
    const unreachable = Object.keys(STORY).filter(
      (id) => !visited.has(id) && id !== "end_eclipse_loss",
    );
    expect(unreachable).toEqual([]);
  });

  it("enforces Ch 1 spoiler boundary and Ch 2 clue placement", () => {
    const ch1Nodes = Object.values(STORY).filter((n) => n.chapter === 1);
    for (const node of ch1Nodes) {
      const granted = [
        ...(node.enter?.clues ?? []),
        ...(node.choices ?? []).flatMap((c) => c.effects?.clues ?? []),
      ];
      expect(granted, `Ch 1 node ${node.id} must not grant handwriting`).not.toContain(
        "handwriting",
      );
      expect(granted, `Ch 1 node ${node.id} must not grant aquarium_ticket`).not.toContain(
        "aquarium_ticket",
      );
    }
    expect(STORY.desk_confront.chapter).toBe(4);
    expect(STORY.end_borrowed_pen.chapter).toBe(4);

    const ch2Nodes = Object.values(STORY).filter((n) => n.chapter === 2);
    for (const node of ch2Nodes) {
      const granted = [
        ...(node.enter?.clues ?? []),
        ...(node.choices ?? []).flatMap((c) => c.effects?.clues ?? []),
      ];
      expect(granted, `Ch 2 node ${node.id} must not grant Ch 3 clue r4_uniform`).not.toContain(
        "r4_uniform",
      );
    }
    expect(STORY.rabbit_entry.enter?.clues).toContain("r5_aquarium");
  });

  it("ensures cautious path gets clear clues first then enters warped before P2", () => {
    const atRabbitEntry = followPath([
      "desk_manual",
      "desk_monitor",
      "desk_door",
      "rabbit_entry",
    ]);
    expect(contentStage(atRabbitEntry.sanity, false)).toBe("clear");
    expect(atRabbitEntry.seenClearClues).toEqual(
      expect.arrayContaining(["r1_manual", "r2_rabbit", "r5_aquarium"]),
    );

    const atBench = followPath([
      "desk_manual",
      "desk_monitor",
      "desk_door",
      "rabbit_entry",
      "rabbit_bench",
    ]);
    expect(contentStage(atBench.sanity, false)).toBe("warped");

    const atPavilion = followPath([
      "desk_manual",
      "desk_monitor",
      "desk_door",
      "rabbit_entry",
      "rabbit_bench",
      "rabbit_pavilion",
    ]);
    expect(contentStage(atPavilion.sanity, false)).toBe("warped");
  });

  it("keeps stare and fullmoon routes balanced without unintended instant SAN zero", () => {
    const atStare = followPath(["desk_window", "desk_stare"]);
    expect(contentStage(atStare.sanity, false)).toBe("warped");

    const stareToPavilion = followPath([
      "desk_window",
      "desk_stare",
      "desk_manual",
      "desk_monitor",
      "desk_roster",
      "desk_door",
      "rabbit_entry",
      "rabbit_bench",
      "rabbit_pavilion",
    ]);
    // 盯月亮 + 全查值班室走长椅进凉亭时，仍能承受至少一次 P2 找茬答错（-8）而不暴毙
    expect(stareToPavilion.sanity).toBeGreaterThan(8);

    const stareToLaughCheck = followPath([
      "desk_window",
      "desk_stare",
      "desk_manual",
      "desk_monitor",
      "desk_roster",
      "desk_door",
      "rabbit_entry",
      "rabbit_laugh_check",
    ]);
    // 盯月亮 + 全查值班室再听树荫笑声，进节点时不会归零，玩家仍可阅读与抉择
    expect(stareToLaughCheck.sanity).toBeGreaterThan(0);

    const stareLaughToPavilion = followPath([
      "desk_window",
      "desk_stare",
      "desk_manual",
      "desk_monitor",
      "desk_roster",
      "desk_door",
      "rabbit_entry",
      "rabbit_laugh_check",
      "rabbit_bench",
      "rabbit_pavilion",
    ]);
    // 即使盯月亮 + 全查值班室 + 听树荫笑声，进凉亭时仍能承受一次 P2 答错（-8）而不暴毙
    expect(stareLaughToPavilion.sanity).toBeGreaterThan(8);

    const windowToFullmoon = followPath([
      "desk_window",
      "desk_manual",
      "desk_monitor",
      "desk_roster",
      "desk_door",
      "rabbit_entry",
      "rabbit_laugh_check",
      "rabbit_bench",
      "rabbit_black_staff",
      "rabbit_fullmoon_step",
    ]);
    // 只看一眼月亮后走满月线，进草地抉择节点不会提前 SAN 归零
    expect(windowToFullmoon.sanity).toBeGreaterThan(0);

    const laughToBlackStaff = followPath([
      "desk_manual",
      "desk_monitor",
      "desk_door",
      "rabbit_entry",
      "rabbit_laugh_check",
      "rabbit_bench",
      "rabbit_black_staff",
    ]);
    expect(contentStage(laughToBlackStaff.sanity, false)).toBe("corrupted");

    const laughToFullmoon = followPath([
      "desk_manual",
      "desk_monitor",
      "desk_door",
      "rabbit_entry",
      "rabbit_laugh_check",
      "rabbit_bench",
      "rabbit_black_staff",
      "rabbit_fullmoon_step",
    ]);
    expect(laughToFullmoon.sanity).toBeGreaterThan(0);
  });

  describe("Ch 3 from the pavilion", () => {
    const toPavilion = [
      "desk_manual", "desk_monitor", "desk_door", "rabbit_entry", "rabbit_bench", "rabbit_pavilion",
    ];
    const toElephant = [...toPavilion, "rabbit_exit", "elephant_entry"];
    const toShop = [...toElephant, "elephant_report", "elephant_log", "drink_shop"];
    const viaRail = [...toElephant, "elephant_rail", "elephant_report", "elephant_log", "drink_shop"];
    const toBooth = [...toShop, "drink_sealed", "guard_booth"];

    it("registers the full 69 scenes, 12 unique endings, six puzzles and 24 clues", () => {
      const nodes = Object.values(STORY);
      expect(nodes).toHaveLength(81);
      expect(nodes).toHaveLength(TARGET_SCOPE.nodes);
      expect(nodes.filter((n) => n.ending).map((n) => n.ending).sort()).toEqual(Object.keys(ENDINGS).sort());
      expect([1, 2, 3, 4, 5, 6].map((ch) => nodes.filter((n) => !n.ending && n.chapter === ch).length))
        .toEqual([7, 7, 14, 17, 14, 10]);
      expect(nodes.filter((n) => n.puzzle)).toHaveLength(TARGET_SCOPE.puzzles);
      expect(nodes.filter((n) => n.puzzle).map((n) => n.id).sort()).toEqual(Object.keys(answers).sort());
      expect(STORY.guard_exit.next).toBe("lion_entry");
      expect(STORY.guard_exit.choices).toBeUndefined();
      expect(STORY.rabbit_mirror_preview).toBeUndefined();
      expect(STORY.rabbit_exit.next).toBe("elephant_entry");
      expect(STORY.rabbit_exit.choices).toBeUndefined();
      const grants = (chapter: number) => nodes.filter((n) => n.chapter === chapter)
        .flatMap((n) => [
          ...(n.enter?.clues ?? []),
          ...(n.puzzle?.successEffects?.clues ?? []),
          ...(n.choices ?? []).flatMap((c) => c.effects?.clues ?? []),
        ]);
      const third = grants(3);
      expect(third.sort()).toEqual([
        "aquarium_ticket", "elephant_log", "r3_elephant", "r4_uniform",
        "r6_zhou_note", "rabbit_blood", "scrap_left",
      ]);
      expect([...grants(1), ...grants(2)].filter((id) => third.includes(id))).toEqual([]);
      expect(grants(4).sort()).toEqual([
        "fur_monitor", "handwriting", "lion_count", "lunar_folder",
        "r7_director_memo", "r8_fourth_rule", "scrap_right", "toy_sofa",
      ]);
      expect(new Set([1, 2, 3, 4].flatMap(grants)).size).toBe(22);
      expect(grants(5).sort()).toEqual(["dry_jellyfish", "eclipse_switch"]);
      expect(grants(6)).toEqual([]);
      expect(new Set([1, 2, 3, 4, 5].flatMap(grants))).toEqual(new Set(Object.keys(CLUES)));
      expect(STORY.office_exit.next).toBe("aquarium_entry");
      expect(STORY.office_exit.choices).toBeUndefined();
      expect(STORY.dome_exit.next).toBe("eclipse_zenith");
      expect(STORY.dome_exit.hint).toBeUndefined();
    });

    it("reaches the north gate without a ticket and reveals R3/R4/R6 under the anchor", () => {
      const booth = followPath([...viaRail, "drink_sealed", "guard_booth"]);
      expect(booth.flags.solved_p2_slice).toBe(true);
      expect(booth.clues).not.toContain("scrap_left");
      expect(booth.clues).not.toContain("aquarium_ticket");
      expect(routeOf(booth)?.key).toBe("watch");
      const anchored = activateAnchor(booth, CLUES).state;
      for (const id of ["r3_elephant", "r4_uniform", "r6_zhou_note"] as const) {
        expect(booth.clues).toContain(id);
        expect(resolveClue(id, CLUES, booth).showingTampered).toBe(true);
        expect(resolveClue(id, CLUES, anchored).revealedDiff).toBe(true);
      }
      const scrap = followPath(["guard_phone", "guard_scrap"], false, anchored);
      expect(scrap.clues).toContain("scrap_left");
      expect(scrap.anchorActive).toBe(false);
      expect(STORY.guard_scrap.choices!.filter((c) => isChoiceVisible(scrap, c)).map((c) => c.to))
        .toEqual(["guard_exit"]);
      expect(followPath(["guard_exit", "lion_entry"], false, scrap).nodeId).toBe("lion_entry");
    });

    it("keeps the unlocked ticket optional and carries it through the pipe scene", () => {
      const take = [...toShop, "drink_sealed", "drink_ticket"];
      expect(() => followPath(take)).toThrow("选项不可用");
      expect(followPath(toBooth, true).clues).not.toContain("aquarium_ticket");
      const scrap = followPath([...take, "guard_booth", "guard_phone", "guard_scrap"], true);
      expect(STORY.guard_scrap.choices!.filter((c) => isChoiceVisible(scrap, c)).map((c) => c.to))
        .toEqual(["guard_pipe"]);
      const gate = followPath(["guard_pipe", "guard_exit"], true, scrap);
      expect(gate.clues).toEqual(expect.arrayContaining(["aquarium_ticket", "scrap_left"]));
      expect(routeOf(gate)?.key).toBe("mirror");
      expect(gate.sanity).toBeGreaterThan(0);
    });

    it("survives a wrong P2 answer and the ticket route even after staring at the moon", () => {
      const pavilion = followPath([
        "desk_window", "desk_stare", "desk_manual", "desk_monitor", "desk_roster", "desk_door",
        "rabbit_entry", "rabbit_laugh_check", "rabbit_bench", "rabbit_pavilion",
      ]);
      const failed = solvePuzzle(pavilion, STORY, STORY.rabbit_pavilion, "A|D");
      expect(failed.ok).toBe(false);
      const gate = followPath([
        "rabbit_exit", "elephant_entry", "elephant_report", "elephant_log", "drink_shop",
        "drink_sealed", "drink_ticket", "guard_booth", "guard_phone", "guard_scrap",
        "guard_pipe", "guard_exit",
      ], true, failed.state);
      expect(gate.sanity).toBeGreaterThan(0);
    });

    it("lets a survivor of the full moon take the mirror route", () => {
      const gate = followPath([
        ...toPavilion.slice(0, -1), "rabbit_black_staff", "rabbit_fullmoon_step", "rabbit_pavilion",
        "rabbit_exit", "elephant_entry", "elephant_report", "drink_shop", "drink_sealed",
        "drink_ticket", "guard_booth", "guard_phone", "guard_scrap", "guard_pipe", "guard_exit",
      ], true);
      expect(gate.flags.fullmoon_route).toBe(true);
      expect(routeOf(gate)?.key).toBe("mirror");
    });

    it("connects both drink traps to END 04 and the copied form to END 06", () => {
      const shop = followPath(viaRail);
      const lure = STORY.drink_shop.choices!.find((c) => c.corruptOnly)!;
      expect(isChoiceVisible(followPath(toShop), lure)).toBe(false);
      expect(isChoiceVisible(shop, lure)).toBe(true);
      expect(isChoiceVisible(activateAnchor(shop, CLUES).state, lure)).toBe(false);
      for (const path of [["end_rabbit_laugh"], ["drink_offer", "end_rabbit_laugh"]]) {
        expect(STORY[followPath(path, false, shop).nodeId].ending).toBe("rabbit_laugh");
      }
      const copy = followPath([
        ...toPavilion, "rabbit_exit", "elephant_entry", "elephant_rail", "elephant_report",
        "drink_shop", "drink_offer", "drink_sealed", "guard_booth", "guard_copy",
      ]);
      expect(STORY[followPath(["end_fake_shift"], false, copy).nodeId].ending).toBe("fake_shift");
      expect(followPath(["guard_phone", "guard_scrap", "guard_exit"], false, copy).sanity)
        .toBeGreaterThan(0);
    });
  });

  describe("Ch 4–6 from the north gate", () => {
    const gate = (ticket = false) => followPath([
      "desk_manual", "desk_monitor", "desk_door", "rabbit_entry", "rabbit_bench",
      "rabbit_pavilion", "rabbit_exit", "elephant_entry", "elephant_report",
      "elephant_log", "drink_shop", "drink_sealed", ...(ticket ? ["drink_ticket"] : []),
      "guard_booth", "guard_phone", "guard_scrap", ...(ticket ? ["guard_pipe"] : []), "guard_exit",
    ], ticket);
    const lions = ["lion_entry", "lion_camera", "lion_archive", "lion_quiz"];
    const toLamp = [...lions, "lion_roar", "office_door", "office_lamp"];
    const toDesk = [...toLamp, "office_warm", "office_sofa", "office_lunar",
      "office_signature", "desk_confront"];
    const assemble = ["office_assemble", "office_rule", "office_dispatch"];

    it("sends the fifth lion to END 02, retries the door and routes a switched-off lamp to END 07", () => {
      const quiz = followPath(lions, false, gate());
      expect(STORY.lion_quiz.puzzle?.options?.map((o) => o.key).sort()).toEqual(["4", "5"]);
      const wrong = solvePuzzle(quiz, STORY, STORY.lion_quiz, "5");
      expect(wrong.ok).toBe(false);
      expect(STORY[wrong.state.nodeId].ending).toBe("fifth_lion");
      expect(wrong.state.flags.lions_safe).toBeUndefined();
      const door = followPath(["lion_roar", "office_door"], false, quiz);
      expect(door.flags.lions_safe).toBe(true);
      expect(door.anchorCharges).toBe(4);
      const bad = solvePuzzle(door, STORY, STORY.office_door, "115");
      expect(bad.state.nodeId).toBe("office_door");
      expect(bad.state.sanity).toBe(door.sanity - 8);
      const lamp = followPath(["office_lamp"], false, bad.state);
      expect(STORY[followPath(["end_lights_out"], false, lamp).nodeId].ending).toBe("lights_out");
      const warm = followPath(["office_warm"], false, lamp);
      expect(warm.anchorCharges).toBe(5);
      expect(warm.flags.office_lit).toBe(true);
    });

    it("preserves a low SAN save through both optional inspections and one error per retryable puzzle", () => {
      const weak = { ...gate(true), sanity: 1, anchorCharges: 0 };
      const door = followPath([...lions, "lion_roar", "office_door"], true, weak);
      const mistake = solvePuzzle(door, STORY, STORY.office_door, "1111");
      const parts = followPath(["office_lamp", "office_warm", "office_sofa", "office_lunar",
        "office_signature", "desk_confront", "office_assemble"], true, mistake.state);
      expect(parts.anchorCharges).toBe(2);
      expect(parts.sanity).toBeGreaterThan(8);
      const bad = solvePuzzle(parts, STORY, STORY.office_assemble, "dark|hour|curtain|roar|name");
      expect(bad.state.nodeId).toBe("office_assemble");
      expect(bad.state.clues).not.toContain("r8_fourth_rule");
      expect(bad.state.sanity).toBe(parts.sanity - 8);
      const exit = followPath(["office_rule", "office_dispatch", "office_exit"], true, bad.state);
      expect(exit.sanity).toBeGreaterThan(0);
    });

    it("keeps the signature after LUNAR and locks END 09 until both counters qualify", () => {
      const lunar = followPath([...toLamp, "office_warm", "office_lunar"], false, gate());
      expect(lunar.clues).toContain("lunar_folder");
      expect(lunar.clues).not.toContain("handwriting");
      expect(lunar.clues).not.toContain("r7_director_memo");
      const desk = followPath(["office_signature", "desk_confront"], false, lunar);
      const pen = STORY.desk_confront.choices!.find((c) => c.to === "end_borrowed_pen")!;
      const ready = { ...desk, undoCount: 5, detectedTamperCount: 3 };
      for (const locked of [
        { ...ready, undoCount: 4 }, { ...ready, detectedTamperCount: 2 },
        { ...ready, clues: ready.clues.filter((id) => id !== "handwriting") },
      ]) {
        expect(isChoiceVisible(locked, pen)).toBe(false);
        expect(isChoiceAvailable(locked, pen)).toBe(false);
      }
      expect(followPath(["end_borrowed_pen"], false, ready).nodeId).toBe("end_borrowed_pen");
    });

    it("requires both halves for P4, preserves a ticket on the dual route and permits mirror alone", () => {
      const desk = followPath(toDesk, true, gate(true));
      const join = STORY.desk_confront.choices!.find((c) => c.to === "office_assemble")!;
      for (const id of ["scrap_left", "scrap_right"]) {
        expect(isChoiceAvailable({ ...desk, clues: desk.clues.filter((c) => c !== id) }, join)).toBe(false);
      }
      const puzzle = STORY.office_assemble.puzzle!;
      expect(puzzle.slots).toBe(5);
      expect(puzzle.pieces!.map((p) => p.id).sort()).toEqual(answers.office_assemble.split("|").sort());
      const dispatch = followPath(assemble, true, desk);
      expect(dispatch.clues).toHaveLength(22);
      expect(dispatch.clues).toContain("r8_fourth_rule");
      for (const branch of ["月蚀线", "水镜线"]) {
        const choice = STORY.office_dispatch.choices!.find((c) => c.branch === branch)!;
        expect(isChoiceVisible(dispatch, choice)).toBe(true);
        const exit = choose(dispatch, STORY, choice, { anyEnding: true });
        expect(exit.nodeId).toBe("office_exit");
        expect(exit.flags.portable_lamp).toBe(true);
        expect(exit.flags.mirror_route).toBe(true);
        expect(!!exit.flags.eclipse_route).toBe(branch === "月蚀线");
      }
    });

    it("allows a first watch to dawn and an unlocked eclipse route without P4 or a ticket", () => {
      const dispatch = followPath([...toDesk, "office_dispatch"], false, gate());
      const mirror = STORY.office_dispatch.choices!.find((c) => c.branch === "水镜线")!;
      expect(isChoiceVisible(dispatch, mirror)).toBe(false);
      expect(() => followPath(["office_exit"], false, dispatch)).toThrow("选项不可用");
      expect(followPath(["office_watch", "end_dawn"], false, dispatch).nodeId).toBe("end_dawn");
      const exit = followPath(["office_exit"], true, dispatch);
      expect(routeOf(exit)?.key).toBe("eclipse");
      expect(exit.clues).not.toContain("r8_fourth_rule");
      expect(exit.clues).not.toContain("aquarium_ticket");
    });

    const stairs = (ticket: boolean, rule: boolean, branch = "月蚀线") => {
      const dispatch = followPath([...toDesk, ...(rule ? assemble : ["office_dispatch"])], true, gate(ticket));
      const choice = STORY.office_dispatch.choices!.find((c) => c.branch === branch)!;
      return choose(dispatch, STORY, choice, { anyEnding: true });
    };
    const lower = ["mirror_steps", "mirror_chen", "mirror_jellyfish", "mirror_sweep", "mirror_valve"];
    const upper = ["dome_archive", "dome_timeline"];
    const finish = ["dome_unlock", "dome_switch", "dome_calibrate", "dome_dark", "dome_exit"];
    const exits = (state: GameState) => STORY[state.nodeId].choices!
      .filter((c) => isChoiceVisible(state, c) && isChoiceAvailable(state, c)).map((c) => c.to);

    it("only hints at the lower-floor detour when carrying the ticket", () => {
      for (const ticket of [false, true]) {
        const dispatch = followPath([...toDesk, "office_dispatch"], true, gate(ticket));
        const eclipse = STORY.office_dispatch.choices!.find(c => c.branch === "月蚀线")!;
        const entry = followPath(["office_exit", "aquarium_entry"], true, dispatch);
        const upstairs = STORY.aquarium_entry.choices!.find(c => c.to === "dome_archive")!;
        expect(meetsCondition(dispatch, eclipse.hintIf)).toBe(ticket);
        expect(meetsCondition(entry, upstairs.hintIf)).toBe(ticket);
        expect(exits(entry)).toContain("dome_archive");
      }
    });

    it("requires the mirror route, ticket and portable lamp separately for the descent", () => {
      const entry = followPath(["aquarium_entry"], true, stairs(true, true));
      expect(exits(entry)).toEqual(["mirror_steps", "dome_archive"]);
      const down = STORY.aquarium_entry.choices!.find((c) => c.to === "mirror_steps")!;
      for (const incomplete of [
        { ...entry, flags: { ...entry.flags, mirror_route: false } },
        { ...entry, flags: { ...entry.flags, portable_lamp: false } },
        { ...entry, clues: entry.clues.filter((c) => c !== "aquarium_ticket") },
      ]) {
        expect(isChoiceAvailable(incomplete, down)).toBe(false);
        expect(exits(incomplete)).toEqual(["dome_archive"]);
      }
    });

    it("reaches END 08 after sweeping, with or without an eclipse route", () => {
      for (const branch of ["水镜线", "月蚀线"]) {
        const entry = followPath(["aquarium_entry"], true, stairs(true, false, branch));
        const valve = followPath(lower, true, entry);
        expect(valve.clues).toContain("dry_jellyfish");
        expect(valve.flags.valve_ready).toBeUndefined();
        if (branch === "水镜线") {
          expect(exits(entry)).toEqual(["mirror_steps"]);
          expect(exits(valve)).toEqual(["end_red_shift"]);
        }
        const end = followPath(["end_red_shift"], true, valve);
        expect(STORY[end.nodeId].ending).toBe("red_shift");
        expect(ENDINGS.red_shift.code).toBe("END 08");
        expect(end.flags.valve_ready).toBeUndefined();
        expect(end.clues).not.toContain("eclipse_switch");
        expect(end.flags.curtain_unlocked).toBeUndefined();
      }
    });

    it("allows P5 without R8 or a ticket and never equates a skipped descent with a valve pact", () => {
      for (const ticket of [false, true]) {
        const entry = followPath(["aquarium_entry"], true, stairs(ticket, false));
        if (!ticket) expect(exits(entry)).toEqual(["dome_archive"]);
        const solo = followPath([...upper, ...finish], true, entry);
        expect(routeOf(solo)?.key).toBe("eclipse");
        expect(solo.clues.includes("aquarium_ticket")).toBe(ticket);
        expect(solo.clues).not.toContain("r8_fourth_rule");
        expect(solo.clues).not.toContain("dry_jellyfish");
        expect(solo.clues).toContain("eclipse_switch");
        expect(solo.flags.valve_ready).toBeUndefined();
        expect(solo.flags.curtain_calibrated).toBe(true);
        expect(solo.flags.aquarium_dark).toBe(true);
      }
    });

    it("joins both routes in one run and keeps the valve pending at the 02:59 checkpoint", () => {
      const pact = followPath(["aquarium_entry", ...lower, "mirror_pact"], true, stairs(true, true));
      expect(pact.flags.valve_ready).toBe(true);
      expect(pact.clues).not.toContain("eclipse_switch");
      const unlocked = followPath([...upper, "dome_unlock"], true, pact);
      expect(unlocked.flags.curtain_unlocked).toBe(true);
      expect(unlocked.flags.curtain_calibrated).toBeUndefined();
      const aligned = followPath(["dome_switch", "dome_calibrate"], true, unlocked);
      expect(aligned.flags.curtain_calibrated).toBe(true);
      expect(aligned.flags.aquarium_dark).toBeUndefined();
      const ready = followPath(["dome_dark", "dome_exit"], true, aligned);
      expect(ready.flags).toMatchObject({
        mirror_route: true, eclipse_route: true, valve_ready: true,
        office_lit: true, aquarium_dark: true, lions_safe: true,
      });
      expect(ready.flags.valve_locked).toBeUndefined();
      expect(ready.clues).toHaveLength(24);
      expect(ready.anchorCharges).toBe(5);
      expect(routeOf(ready)?.label).toBe("水镜线 · 月蚀线");
      expect(STORY[ready.nodeId].time).toBe("02:59");
      expect(STORY[ready.nodeId].ending).toBeUndefined();
      expect(ready.visited.filter((id) => STORY[id].chapter === 5)).toHaveLength(14);
    });

    it("requires five ordered cards, charges for a wrong P5 and supports low SAN saves on both paths", () => {
      const timeline = STORY.dome_timeline;
      const puzzle = timeline.puzzle!;
      expect(puzzle.kind).toBe("assemble");
      expect(puzzle.slots).toBe(5);
      expect(puzzle.pieces!.map((p) => p.id).sort()).toEqual(answers.dome_timeline.split("|").sort());
      expect(timeline.next).toBeUndefined();
      expect(timeline.choices).toBeUndefined();
      for (const detour of [[], [...lower, "mirror_pact"]]) {
        const weak = { ...stairs(true, false), sanity: 1, anchorCharges: 0 };
        const state = followPath(["aquarium_entry", ...detour, ...upper], true, weak);
        const wrong = solvePuzzle(state, STORY, timeline, "moon|pool|lunar|whistle|shift");
        expect(wrong.ok).toBe(false);
        expect(wrong.state.nodeId).toBe(timeline.id);
        expect(wrong.state.flags.curtain_unlocked).toBeUndefined();
        expect(wrong.state.sanity).toBe(state.sanity - 8);
        const ready = followPath(finish, true, wrong.state);
        expect(ready.sanity).toBeGreaterThan(0);
        expect(ready.flags.curtain_unlocked).toBe(true);
        expect(ready.clues).not.toContain("r8_fourth_rule");
        const zero = solvePuzzle({ ...state, sanity: 8 }, STORY, timeline, "");
        expect(failureOf(zero.state)).toBe("end_eclipse_loss");
      }
    });

    const checkpoint = (ticket: boolean, rule: boolean, pact: boolean) => followPath([
      "aquarium_entry", ...(pact ? [...lower, "mirror_pact"] : []), ...upper, ...finish,
    ], true, stairs(ticket, rule));
    const toRoster = (pact: boolean) => [
      "eclipse_zenith", pact ? "eclipse_together" : "eclipse_alone",
      "eclipse_voice", "eclipse_memory", "eclipse_roster",
    ];

    it("checks all prerequisites at 03:00 and locks the valve only with the pact", () => {
      for (const pact of [false, true]) {
        const ready = checkpoint(true, true, pact);
        const zenith = followPath(["eclipse_zenith"], true, ready);
        expect(STORY[zenith.nodeId].time).toBe("03:00");
        expect(zenith.flags.eclipse_active).toBeUndefined();
        expect(zenith.flags.valve_locked).toBeUndefined();
        const target = pact ? "eclipse_together" : "eclipse_alone";
        expect(exits(zenith)).toEqual([target]);
        for (const flag of ["eclipse_route", "lions_safe", "curtain_unlocked", "curtain_calibrated", "aquarium_dark"]) {
          const missing = { ...zenith, flags: { ...zenith.flags, [flag]: false } };
          expect(exits(missing), flag).toEqual([]);
        }
        const hidden = STORY.eclipse_zenith.choices!.find((c) => c.to !== target)!;
        expect(() => choose(zenith, STORY, hidden)).toThrow("选项不可用");
        const closed = followPath([target], true, zenith);
        expect(closed.flags.eclipse_active).toBe(true);
        expect(!!closed.flags.valve_locked).toBe(pact);
        expect(closed.flags.office_lit).toBe(true);
        expect(ready.flags.valve_locked).toBeUndefined();
      }
    });

    it.each([
      { ticket: false, rule: false, pact: false, end: "take_moon", code: "END 10" },
      { ticket: true, rule: false, pact: true, end: "take_moon", code: "END 10" },
      { ticket: false, rule: true, pact: false, end: "wake_moon", code: "END 11" },
      { ticket: true, rule: true, pact: false, end: "wake_moon", code: "END 11" },
      { ticket: true, rule: true, pact: true, end: "co_eclipse", code: "END 12" },
    ])("reaches $code from start with ticket=$ticket, R8=$rule, pact=$pact", ({ ticket, rule, pact, end, code }) => {
      const roster = followPath(toRoster(pact), true, checkpoint(ticket, rule, pact));
      expect(exits(roster)).toEqual([rule ? "eclipse_orders" : "eclipse_shift"]);
      const path = rule ? ["eclipse_orders", "eclipse_call", "eclipse_return"] : ["eclipse_shift"];
      const final = followPath(path, true, roster);
      expect(!!final.flags.solved_p6).toBe(rule);
      expect(!!final.flags.roster_torn).toBe(rule);
      expect(!!final.flags.valve_locked).toBe(pact);
      expect(exits(final)).toEqual(["end_" + end]);
      if (rule) {
        for (const flag of ["solved_p6", "roster_torn"]) {
          expect(exits({ ...final, flags: { ...final.flags, [flag]: false } })).toEqual([]);
        }
      }
      const result = followPath(["end_" + end], true, final);
      expect(result.sanity).toBeGreaterThan(0);
      const ending = STORY[result.nodeId];
      expect(ending.time).toBe("03:03");
      expect(ending.ending).toBe(end);
      expect(ENDINGS[ending.ending!]).toMatchObject({ code, grade: "TRUE" });
    });

    it("offers a shorter conversation and only accepts the single genuine instruction", () => {
      const state = followPath(["eclipse_zenith", "eclipse_alone", "eclipse_voice",
        "eclipse_roster", "eclipse_orders"], true, checkpoint(false, true, false));
      const node = STORY[state.nodeId];
      expect(state.visited).not.toContain("eclipse_memory");
      expect(node.puzzle).toMatchObject({ kind: "spot-diff", selectCount: 1, answer: "B" });
      expect(node.puzzle!.options!.map((o) => o.key)).toEqual(["A", "B", "C"]);
      expect(node.next).toBeUndefined();
      expect(node.choices).toBeUndefined();
      for (const wrong of ["A", "C", "A|B", "B|C", ""]) {
        const failed = solvePuzzle(state, STORY, node, wrong);
        expect(failed.ok).toBe(false);
        expect(failed.state.nodeId).toBe(node.id);
        expect(failed.state.sanity).toBe(state.sanity - 8);
        expect(failed.state.flags.solved_p6).toBeUndefined();
      }
      const zero = solvePuzzle({ ...state, sanity: 8 }, STORY, node, "C");
      expect(failureOf(zero.state)).toBe("end_eclipse_loss");
      expect(STORY[failureOf(zero.state)!].ending).toBe("eclipse_loss");
    });

    it("can retry P6 from a 1 SAN checkpoint without charges and still complete the pact", () => {
      const weak = { ...checkpoint(true, true, true), sanity: 1, anchorCharges: 0 };
      const state = followPath([...toRoster(true), "eclipse_orders"], true, weak);
      const wrong = solvePuzzle(state, STORY, STORY.eclipse_orders, "A");
      expect(wrong.state.sanity).toBeGreaterThan(0);
      expect(wrong.state.flags.valve_locked).toBe(true);
      const result = followPath(["eclipse_call", "eclipse_return", "end_co_eclipse"], true, wrong.state);
      expect(result.sanity).toBeGreaterThan(0);
      expect(result.anchorCharges).toBe(0);
    });
  });

  it("contains no deprecated moon labels or fixed script contradictions", () => {
    const banned = [
      "月蚀吞没",
      "血月临蚀",
      "只有 4 头——多出来的",
      "没戴工牌的袖扣",
      "揉皱的纸巾",
      "泛青的晨云",
      "带着假票",
      "一个月内不要修复",
      "代号 04",
      "月光改写过的四行字",
      "抬头看她",
      "月姐就在水底下",
      "白狮子园空无一人",
      "时钟倒拨了一格",
      "刚才明明只是一堵",
      "带着半截暗墨虚线连夜离开",
      "**",
      // 维多利亚晚期 + 轻蒸汽朋克时代背景防回归守卫
      "监控",
      "探头",
      "红外屏",
      "巡检屏",
      "值班屏",
      "录像",
      "对讲机",
      "读卡器",
      "磁带",
      "圆珠笔",
      "塑封",
      "灯箱",
      "条形码",
      "防水笔",
      "身份证",
      "防盗帘",
      "矿泉水",
      "收银条",
      "压力测试",
      "整蛊",
      "柏油路",
      "腕表",
      "没回消息",
      "省电费",
      "戒糖",
      "豆浆",
      "保安",
      "安保亭",
      "饮料店",
      "手电筒",
      "上班",
      "下班",
      "员工",
      "同事",
      "工资",
      "电闸",
    ];
    const corpus: string[] = [];
    for (const s of [0, 1, 14, 15, 29, 30, 49, 50, 74, 75, 100]) {
      const st = sanityState(s);
      corpus.push(st.label, st.note ?? "");
    }
    for (const node of Object.values(STORY)) {
      corpus.push(node.title, node.place, ...node.text, node.corruptWhisper ?? "");
      for (const c of node.choices ?? []) {
        corpus.push(
          c.label,
          c.hint ?? "",
          c.lockedHint ?? "",
          c.labelVariants?.warped ?? "",
          c.labelVariants?.corrupted ?? "",
        );
      }
      if (node.puzzle) {
        corpus.push(
          node.puzzle.prompt,
          node.puzzle.failText,
          node.puzzle.successText,
          ...(node.puzzle.options ?? []).map((o) => o.text),
          ...(node.puzzle.pieces ?? []).map((p) => p.text),
        );
      }
    }
    for (const clue of Object.values(CLUES)) {
      corpus.push(
        clue.title,
        clue.body,
        clue.variants?.warped?.title ?? "",
        clue.variants?.warped?.body ?? "",
        clue.variants?.warped?.tamperHint ?? "",
        clue.variants?.corrupted?.title ?? "",
        clue.variants?.corrupted?.body ?? "",
        clue.variants?.corrupted?.tamperHint ?? "",
      );
    }
    for (const ending of Object.values(ENDINGS)) {
      corpus.push(ending.title, ending.desc, ...ending.text);
    }
    for (const ach of Object.values(ACHIEVEMENTS)) {
      corpus.push(ach.title, ach.goal, ach.note, ach.hint ?? "", ach.silver ?? "");
    }

    const joined = corpus.join("\n");
    for (const term of banned) {
      expect(joined, `deprecated/contradictory phrase found: ${term}`).not.toContain(term);
    }
  });
});
