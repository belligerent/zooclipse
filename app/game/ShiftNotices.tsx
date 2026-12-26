import { useCallback, useEffect, useState, type RefObject } from "react";
import { ACHIEVEMENTS, earnedFromAlbum, earnedInShift, type AchievementId } from "@/lib/achievements";
import { award, readAlbum, recordRuleView } from "@/lib/save";
import { START_NODE, STORY } from "@/lib/story";
import type { ClueId, ContentStage, GameState } from "@/lib/types";
import { Icon } from "../Insignia";

type Notice = { id: AchievementId; top: boolean };

export function ShiftNotices({ state, open, drawer, stage }: {
  state: GameState;
  open: boolean;
  drawer: RefObject<HTMLElement | null>;
  stage: ContentStage;
}) {
  const [queue, setQueue] = useState<Notice[]>([]);
  const current = queue[0];
  const enqueue = useCallback((ids: AchievementId[], top = false) => {
    if (!ids.length) return;
    const batch = ids.map(id => ({ id, top }));
    setQueue(old => ids.includes("moon_lady") ? [...batch, ...old] : [...old, ...batch]);
  }, []);

  useEffect(() => {
    if (!state.flags.started) return;
    const album = readAlbum();
    const ids = earnedInShift(state);
    if (state.nodeId === START_NODE && !state.undoCount && album.length) ids.push("again");
    const ending = STORY[state.nodeId]?.ending;
    if (ending) {
      if (!album.includes(ending)) album.push(ending);
      ids.push(...earnedFromAlbum(album));
    }
    enqueue(award(ids, album));
  }, [state, enqueue]);

  useEffect(() => {
    if (!open || !drawer.current || !state.flags.started) return;
    const observer = new IntersectionObserver(entries => {
      if (document.querySelector("dialog[open]")) return;
      for (const entry of entries) {
        if (!entry.target.isConnected || entry.intersectionRatio < 1) continue;
        observer.unobserve(entry.target);
        const rule = entry.target.getAttribute("data-rule") as ClueId | null;
        const top = entry.boundingClientRect.top > window.innerHeight / 2;
        if (!rule) enqueue(award(["moon_lady"]), top);
        else if (recordRuleView(rule, stage)) enqueue(award(["versions"]), top);
      }
    }, { threshold: 1 });
    drawer.current.querySelectorAll(".archive-name, [data-rule]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [open, drawer, stage, state.flags.started, enqueue]);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setQueue(old => old.slice(1)), current.id === "moon_lady" ? 4200 : 3200);
    return () => clearTimeout(timer);
  }, [current]);

  if (!current) return null;
  const entry = ACHIEVEMENTS[current.id];
  return (
    <div key={current.id} className={`achievement-toast ${current.top ? "top" : "bottom"}`} role="status">
      <Icon name="moon" />
      <div>
        <small>{entry.hint ? "隐藏成就" : "成就"}已解锁 · {entry.group}</small>
        <strong>{entry.title}</strong>
        <p>{entry.note}</p>
      </div>
    </div>
  );
}
