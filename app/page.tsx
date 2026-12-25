"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CLUES, ENDINGS, STORY, TARGET_SCOPE } from "@/lib/story";
import { readAlbum, readSaves } from "@/lib/save";

const PLAYABLE_NODES = Object.keys(STORY).length;
const CLUE_TOTAL = Object.keys(CLUES).length;
const ENDING_TOTAL = Object.keys(ENDINGS).length;
const DYNAMIC_RULE_TOTAL = Object.values(CLUES).filter((c) => c.tamperable).length;

export default function HomePage() {
  const [unlocked, setUnlocked] = useState(0);
  const [hasSave, setHasSave] = useState(false);

  useEffect(() => {
    setUnlocked(readAlbum().length);
    setHasSave(!!readSaves().auto);
  }, []);

  return (
    <main className="shell home">
      <div className="home-bg" aria-hidden />
      <header className="home-head">
        <div className="home-moon" aria-hidden>
          <span className="moon-disc" />
          <span className="moon-shadow" />
        </div>
        <p className="kicker">规则怪谈 · 第四类动态污染 / 垂直切片</p>
        <h1>
          月蚀<span className="accent">动物园</span>
        </h1>
        <div className="home-en">Z O O C L I P S E</div>
        <p className="lede">
          22:00，你替失联的夜班主管「月姐」值闭园夜班。云层散开，天空悬着一轮不该在今晚出现的满月——
          随着月相变满，手册上的字迹会悄悄改变，而涂改处留下的竟然是你自己的笔迹。
        </p>

        <div className="home-actions">
          <Link className="btn primary" href="/game">
            开始夜班
          </Link>
          <Link className={`btn ${hasSave ? "" : "dim"}`} href="/game?continue=1">
            继续上次
          </Link>
          <Link className="btn ghost" href="/gallery">
            结局图鉴 <em>{unlocked}/{ENDING_TOTAL}</em>
          </Link>
        </div>

        <ul className="home-stats">
          <li><b>{PLAYABLE_NODES}</b>/{TARGET_SCOPE.nodes} 节点（切片）</li>
          <li><b>{CLUE_TOTAL}</b> 条线索（含 {DYNAMIC_RULE_TOTAL} 动态规则）</li>
          <li><b>{ENDING_TOTAL}</b> 个结局</li>
          <li><b>{TARGET_SCOPE.routes}</b> 条路线</li>
        </ul>
      </header>

      <footer className="home-foot">
        <p>纯前端离线 · 月相理智（SAN）· 哑光地图虚线锚点 · 真伪找茬谜题 · 自动/手动存档</p>
        <p className="home-tip">提示：当你感到不对劲时，打开「线索本」并按下「握住虚线」。</p>
      </footer>
    </main>
  );
}
