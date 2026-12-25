"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ENDINGS } from "@/lib/story";
import { formatTime, readAlbumData } from "@/lib/save";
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
      <header className="page-head">
        <p className="kicker">月蚀档案 · 结局图鉴</p>
        <h1>
          已解锁 <span className="accent">{unlocked.length}</span> / {entries.length}
        </h1>
        <p className="lede">
          记录保存在当前浏览器本地。完成任意一个结局即可解锁特殊分支「水镜线 / 月蚀线」。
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
              <h3>{open ? value.title : "？？？"}</h3>
              <p>{open ? value.desc : "还有一页值班记录被月光遮住了。"}</p>
              {when ? <span className="ending-when">{when} 解锁</span> : null}
            </article>
          );
        })}
      </section>

      <div className="page-actions">
        <Link className="btn" href="/">
          返回封面
        </Link>
        <Link className="btn primary" href="/game">
          回到夜班
        </Link>
      </div>
    </main>
  );
}
