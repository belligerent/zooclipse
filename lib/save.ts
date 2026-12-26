import type { ClueId, ContentStage, EndingKey, GameState } from "./types";
import { earnedFromAlbum, earnedInShift, IDS, type AchievementId, type Records } from "./achievements";
import { STORY } from "./story";

const SAVE_KEY = "zooclipse.saves.v1";
const ALBUM_KEY = "zooclipse.album.v1";
const ACHIEVEMENT_KEY = "zooclipse.achievements.v1";
const READ_KEY = "zooclipse.readRules.v1";

export interface SaveSlot {
  id: string;
  label: string;
  at: number;
  nodeTitle: string;
  state: GameState;
}

export interface SaveBook {
  auto: SaveSlot | null;
  manual: [SaveSlot | null, SaveSlot | null, SaveSlot | null];
}

export interface AlbumData {
  unlocked: EndingKey[];
  meta: Partial<Record<EndingKey, number>>;
}

const EMPTY_BOOK: SaveBook = { auto: null, manual: [null, null, null] };

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// 两版预告旧票都应在饮料店重新选择。直接还原到原岔口，避免重复扣 SAN。
function restoreSlot(slot?: SaveSlot | null): SaveSlot | null {
  if (!slot) return null;
  const { state } = slot;
  const isPreview = (id: string) =>
    id === "rabbit_mirror_preview" || id === "desk_special_preview";
  const oldTicket = state?.visited?.some(isPreview) || isPreview(state?.nodeId);
  if (!oldTicket) return slot;

  const nodeId = state.nodeId === "rabbit_mirror_preview" ? "rabbit_exit"
    : state.nodeId === "desk_special_preview" ? "desk_door" : state.nodeId;
  const flags = { ...state.flags };
  delete flags.mirror_route;
  return {
    ...slot,
    nodeTitle: STORY[nodeId]?.title ?? slot.nodeTitle,
    state: {
      ...state,
      nodeId,
      flags,
      visited: state.visited.filter((id) => !isPreview(id)),
      clues: state.clues.filter((id) => id !== "aquarium_ticket"),
      seenClearClues: state.seenClearClues.filter((id) => id !== "aquarium_ticket"),
    },
  };
}

export function readSaves(): SaveBook {
  if (typeof window === "undefined") return EMPTY_BOOK;
  const parsed = safeParse<Partial<SaveBook>>(window.localStorage.getItem(SAVE_KEY), {});
  return {
    auto: restoreSlot(parsed.auto),
    manual: [
      restoreSlot(parsed.manual?.[0]),
      restoreSlot(parsed.manual?.[1]),
      restoreSlot(parsed.manual?.[2]),
    ],
  };
}

export function writeSaves(book: SaveBook): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(book));
}

export function saveAuto(state: GameState, nodeTitle: string): void {
  const book = readSaves();
  book.auto = {
    id: "auto",
    label: "自动存档",
    at: Date.now(),
    nodeTitle,
    state,
  };
  writeSaves(book);
}

export function clearAuto(): void {
  const book = readSaves();
  book.auto = null;
  writeSaves(book);
}

export function saveManual(index: 0 | 1 | 2, state: GameState, nodeTitle: string): void {
  const book = readSaves();
  book.manual[index] = {
    id: `slot-${index + 1}`,
    label: `存档位 ${index + 1}`,
    at: Date.now(),
    nodeTitle,
    state,
  };
  writeSaves(book);
}

export function deleteManual(index: 0 | 1 | 2): void {
  const book = readSaves();
  book.manual[index] = null;
  writeSaves(book);
}

export function readAlbumData(): AlbumData {
  if (typeof window === "undefined") return { unlocked: [], meta: {} };
  const parsed = safeParse<Partial<AlbumData>>(window.localStorage.getItem(ALBUM_KEY), {});
  return {
    unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : [],
    meta: parsed.meta ?? {},
  };
}

export function readAlbum(): EndingKey[] {
  return readAlbumData().unlocked;
}

export function unlockEnding(key: EndingKey): boolean {
  if (typeof window === "undefined") return false;
  const data = readAlbumData();
  if (data.unlocked.includes(key)) return false;
  data.unlocked.push(key);
  data.meta[key] = Date.now();
  window.localStorage.setItem(ALBUM_KEY, JSON.stringify(data));
  return true;
}

export function readAchievements(): Records {
  if (typeof window === "undefined") return {};
  const raw = safeParse<Records | null>(window.localStorage.getItem(ACHIEVEMENT_KEY), null);
  return Object.fromEntries(IDS.filter(id => Number.isFinite(raw?.[id])).map(id => [id, raw?.[id]]));
}

export function award(ids: AchievementId[], album = readAlbum()): AchievementId[] {
  if (typeof window === "undefined") return [];
  const records = readAchievements();
  const fresh: AchievementId[] = [];
  for (const id of ids) {
    if (id === "final" || records[id] !== undefined) continue;
    records[id] = Date.now();
    fresh.push(id);
  }
  if (!records.final && album.includes("co_eclipse") && IDS.every(id => id === "final" || records[id])) {
    records.final = Date.now();
    fresh.push("final");
  }
  if (fresh.length) window.localStorage.setItem(ACHIEVEMENT_KEY, JSON.stringify(records));
  return fresh;
}

export function syncAchievements(): Records {
  const book = readSaves();
  const album = readAlbum();
  const ids = earnedFromAlbum(album);
  for (const slot of [book.auto, ...book.manual]) {
    if (slot && STORY[slot.state.nodeId]) ids.push(...earnedInShift(slot.state));
  }
  award(ids, album);
  return readAchievements();
}

export function recordRuleView(id: ClueId, stage: ContentStage): boolean {
  const storage = window.localStorage;
  const seen = safeParse<Partial<Record<ClueId, ContentStage[]>>>(storage.getItem(READ_KEY), {}) ?? {};
  const versions = new Set(Array.isArray(seen[id]) ? seen[id] : []);
  if (!versions.has(stage)) {
    versions.add(stage);
    seen[id] = [...versions];
    storage.setItem(READ_KEY, JSON.stringify(seen));
  }
  return versions.has("clear") && versions.has("warped") && versions.has("corrupted");
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
