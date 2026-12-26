"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CLUES, ENDINGS, STORY, TARGET_SCOPE } from "@/lib/story";
import { readAlbum, readSaves, syncAchievements } from "@/lib/save";
import { Crest, Icon } from "./Insignia";
import "./cover.css";
import { IDS } from "@/lib/achievements";

const PLAYABLE_NODES = Object.keys(STORY).length;
const CLUE_TOTAL = Object.keys(CLUES).length;
const ENDING_TOTAL = Object.keys(ENDINGS).length;
const DYNAMIC_RULE_TOTAL = Object.values(CLUES).filter((c) => c.tamperable).length;

export default function HomePage() {
  const guide = useRef<HTMLDialogElement>(null);
  const [unlocked, setUnlocked] = useState(0);
  const [hasSave, setHasSave] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    setUnlocked(readAlbum().length);
    setHasSave(!!readSaves().auto);
    setCount(Object.keys(syncAchievements()).length);
  }, []);

  return (
    <main className={`home ${count >= 27 ? "after-dawn" : ""}`}>
      <div className="home-bg" aria-hidden />
      <div className="motes" aria-hidden>
        {Array.from({ length: 24 }, (_, i) => <i key={i} style={{
          left: `${i * 37 % 100}%`, top: `${i * 67 % 92 + 6}%`,
          animationDelay: `-${i * 1.7}s`, animationDuration: `${8 + i % 6}s`,
        }} />)}
      </div>
      {count >= 9 && <span className="shift-badge">04　/　{count === IDS.length ? "最后一任夜班员" : "夜班巡园员"}</span>}
      <section className="home-head">
        <Crest />
        <h1>月蚀动物园</h1>
        <div className="home-en" lang="en">Zooclipse</div>
        <nav className="home-actions" aria-label="主菜单">
          <Link className="menu-item featured" href="/game">
            <Icon name="lamp" />开始夜班<Icon name="arrow" />
          </Link>
          {hasSave ? (
            <Link className="menu-item" href="/game?continue=1">
              <Icon name="clock" />继续上次<Icon name="arrow" />
            </Link>
          ) : (
            <button className="menu-item" disabled title="暂无自动存档">
              <Icon name="clock" />继续上次<Icon name="lock" />
            </button>
          )}
          <Link className="menu-item" href="/gallery">
            <Icon name="book" />结局图鉴<em>{unlocked} / {ENDING_TOTAL}</em>
          </Link>
          <Link className="menu-item" href="/achievements">
            <Icon name="medal" />夜班成就<em>{count} / {IDS.length}</em>
          </Link>
        </nav>
        <button className="guide-trigger" onClick={() => guide.current?.showModal()}>
          <Icon name="info" />巡园须知
        </button>
      </section>
      <dialog ref={guide} className="guide" aria-labelledby="guide-title">
        <div className="drawer-head">
          <h2 id="guide-title">巡园须知</h2>
          <button className="hud-btn" onClick={() => guide.current?.close()}>关闭</button>
        </div>
        <p>22:00，你替失联的夜班主管「月姐」值闭园夜班。云层散开，天空悬着一轮不该在今晚出现的满月。</p>
        <p>理智越低，月相越满，手册上的字迹会悄悄改变。打开「线索本」，按「握住虚线」对照原文。每幕首次识破改写消耗 1 次暗墨，同一幕复查或没有改写时不消耗。</p>
        <p>进度自动保存在当前浏览器。开始新夜班会覆盖自动存档，如需保留进度，请先在「存档」中手动保存。</p>
        <p>全六章 · {PLAYABLE_NODES} 个剧情节点 · {TARGET_SCOPE.routes} 条路线<br />
          {CLUE_TOTAL} 条线索 · {DYNAMIC_RULE_TOTAL} 条动态规则 · {ENDING_TOTAL} 个结局</p>
      </dialog>
    </main>
  );
}
