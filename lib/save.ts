import type { EndingKey, GameState } from "./types";

const SAVE_KEY = "zooclipse.saves.v1";
const ALBUM_KEY = "zooclipse.album.v1";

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

export function readSaves(): SaveBook {
  if (typeof window === "undefined") return EMPTY_BOOK;
  const parsed = safeParse<Partial<SaveBook>>(window.localStorage.getItem(SAVE_KEY), {});
  return {
    auto: parsed.auto ?? null,
    manual: [
      parsed.manual?.[0] ?? null,
      parsed.manual?.[1] ?? null,
      parsed.manual?.[2] ?? null,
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

export function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
