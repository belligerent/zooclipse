"use client";

import { useEffect, useState } from "react";
import { ACHIEVEMENTS, GROUPS, IDS, type Group, type Records } from "@/lib/achievements";
import { formatTime, readAlbum, readSaves, syncAchievements } from "@/lib/save";
import { contentStage } from "@/lib/sanity";
import type { GameState } from "@/lib/types";
import "./archive.css";

const rewards = [
  [9, "旧版夜班证", "封面已佩戴 04 号夜班巡园证。"],
  [18, "废弃值班记录", "05:59　值班室的椅背上又有一双湿袜子。留条便签，明天记得问问，是谁替我晾的。"],
  [27, "天光", "封面已换上破晓时的天空。"],
  [33, "林月的便签", "早上要两杯热红茶。要是我来晚了，先喝你自己的那杯。"],
  [36, "最后一任夜班员", "04 号夜班证已注销。\n\n你把证件翻过来，背面那条虚线终于接成了圆。窗外天亮了。你拨下床头黄铜发条闹钟的止铃栓，把卡在「22:00」的定闹铜针拨开。\n\n今晚，不用再来当值了。"],
] as const;

function Dial({ records }: { records: Records }) {
  return (
    <svg className="archive-dial" viewBox="0 0 150 150" aria-hidden>
      <circle cx="75" cy="75" r="54" fill="none" stroke="currentColor" opacity=".22" />
      {IDS.map((id, i) => (
        <line key={id} x1="75" x2="75" y1="8" y2={i % 3 ? "14" : "18"}
          stroke={records[id] ? "var(--gold)" : "currentColor"} opacity={records[id] ? 1 : .32}
          strokeWidth={records[id] ? 2.5 : 1} transform={`rotate(${10 * i} 75 75)`} />
      ))}
      <path fill="currentColor" d="M91 39A39 39 0 1 0 111 91A34 34 0 0 1 91 39Z" />
      <path fill="var(--gold)" d="M91 51L93 62L104 64L93 66L91 77L89 66L78 64L89 62Z" />
    </svg>
  );
}

export function Archive({ shift }: { shift?: GameState }) {
  const [data, setData] = useState<{ records: Records; hints: boolean; silver: boolean; trueEnd: boolean }>();
  const [group, setGroup] = useState<Group | "全部">("全部");
  const [lockedOnly, setLockedOnly] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const [clear, setClear] = useState(false);

  useEffect(() => {
    const state = shift ?? readSaves().auto?.state;
    const album = readAlbum();
    setData({
      records: syncAchievements(),
      hints: album.length > 0,
      silver: !!state && contentStage(state.sanity, state.anchorActive) === "corrupted",
      trueEnd: album.includes("co_eclipse"),
    });
  }, [shift]);

  if (!data) return <p className="lede">正在翻阅交班簿…</p>;
  const { records, hints, silver, trueEnd } = data;
  const total = Object.keys(records).length;
  const list = IDS.filter(id => group === "全部" || ACHIEVEMENTS[id].group === group);
  const visible = list.filter(id => !lockedOnly || !records[id]);
  const rewardCount = rewards.filter(([n]) => total >= n && (n !== 33 || trueEnd)).length;

  return (
    <section className="archive">
      <header className="archive-head">
        <div>
          <p className="archive-serial">04　/　巡园员个人档案</p>
          <h1>夜班异常档案</h1>
          <p>已解锁 <b>{total}</b> / {IDS.length} 项成就</p>
        </div>
        <Dial records={records} />
      </header>
      <div className="archive-tabs">
        <button aria-pressed={!showRewards} onClick={() => setShowRewards(false)}>成就记录</button>
        <button aria-pressed={showRewards} onClick={() => setShowRewards(true)}>收藏奖励　{rewardCount}/5</button>
      </div>
      {showRewards ? (
        <div className="archive-rewards">
          {rewards.map(([n, name, body]) => {
            const open = total >= n && (n !== 33 || trueEnd);
            return <article key={n} className={open ? "earned" : ""}>
              <small>{n} 项{n === 33 ? " · END 12" : ""}</small>
              <h2>{open || n < 33 ? name : "密封附件"}</h2>
              <p>{open ? body : total < n ? `还需 ${n - total} 项成就` : "等待第十二页结局归档"}</p>
            </article>;
          })}
        </div>
      ) : (
        <>
          <div className="archive-filters">
            {(["全部", ...GROUPS] as const).map(g =>
              <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}
          </div>
          <div className="archive-tools">
            <span>已归档 {list.filter(id => records[id]).length} / {list.length}</span>
            {silver && <button aria-pressed={clear} onClick={() => setClear(!clear)}>
              {clear ? "松开虚线" : "银光浮现 · 对照原墨"}
            </button>}
            <label><input type="checkbox" checked={lockedOnly} onChange={e => setLockedOnly(e.target.checked)} /> 仅看未解锁</label>
          </div>
          <div className="archive-grid">
            {visible.map(id => {
              const item = ACHIEVEMENTS[id];
              const time = records[id];
              const hidden = !time && !!item.hint;
              const changed = silver && !clear && item.silver;
              return (
                <article key={id} className={time ? "earned" : ""}>
                  <header>
                    <small>{String(IDS.indexOf(id) + 1).padStart(2, "0")}　/　{item.group}</small>
                    <span>{time ? "✓ 已解锁" : hidden ? "隐藏" : "未解锁"}</span>
                  </header>
                  <h2>{hidden ? "未公开档案" : item.title}</h2>
                  <p>{hidden ? (hints ? item.hint : "交过一次班，纸页上就会留下提示。") : item.goal}</p>
                  {time && <>
                    <p className={changed ? "silver" : "archive-note"}>{changed || item.note}</p>
                    <small>{formatTime(time)} 归档</small>
                  </>}
                </article>
              );
            })}
          </div>
          {!visible.length && <p className="lede">这一组档案已经收齐。</p>}
        </>
      )}
    </section>
  );
}
