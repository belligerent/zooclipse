"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ENDINGS } from "@/lib/story";
import { formatTime, readAlbumData } from "@/lib/save";
import { Icon } from "../Insignia";
import { Panorama } from "../game/Panorama";
import type { EndingKey } from "@/lib/types";

export default function GalleryPage() {
  const [unlocked, setUnlocked] = useState<EndingKey[]>([]);
  const [meta, setMeta] = useState<Partial<Record<EndingKey, number>>>({});

  useEffect(() => {
    const data = readAlbumData();
    setUnlocked(data.unlocked);
    setMeta(data.meta);
  }, []);

  const entries = Object.entries(ENDINGS) as [EndingKey, (typeof ENDINGS)[EndingKey]][];

  return (
    <main className="shell gallery">
      <nav className="archive-nav">
        <Link href="/">← 返回封面</Link>
        <Link href="/achievements">夜班成就</Link>
        <Link href="/game?continue=1">回到夜班 →</Link>
      </nav>
      <header className="page-head">
        <p className="kicker">04　/　月蚀档案</p>
        <h1>结局图鉴</h1>
        <p className="lede">
          已解锁 {unlocked.length} / {entries.length}，记录保存在当前浏览器。<br />完成任意一个结局即可解锁特殊分支「水镜线 / 月蚀线」。
        </p>
      </header>

      <section className="gallery-grid">
        {entries.map(([key, value]) => {
          const open = unlocked.includes(key);
          const when = open && meta[key] ? formatTime(meta[key] as number) : "";
          return (
            <article key={key} className={`ending-card ${open ? "open" : "locked"}`}>
              <div className="ending-card-top">
                <span className="ending-code">{value.code}</span>
                <span className={`grade grade-${value.grade.toLowerCase()}`}>{value.grade}</span>
              </div>
              <h3>{open ? value.title : <><Icon name="lock" />尚未解锁</>}</h3>
              {open && (
                <>
                  <Panorama id={`end_${key}`} title={value.title} />
                  <Panorama id={`end_${key}`} title={value.title + " · 尾声"} epilogue />
                </>
              )}
              <p>{open ? value.desc : "这页记录被月光遮住了。"}</p>
              {when ? <span className="ending-when">{when} 解锁</span> : null}
            </article>
          );
        })}
      </section>

      <div className="page-actions">
        <Link className="btn" href="/">
          返回封面
        </Link>
        <Link className="btn" href="/achievements">夜班成就</Link>
        <Link className="btn primary" href="/game?continue=1">
          回到夜班
        </Link>
      </div>
    </main>
  );
}
