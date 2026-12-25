"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CLUES, ENDINGS, START_NODE, STORY } from "@/lib/story";
import {
  activateAnchor,
  choose,
  createState,
  deactivateAnchor,
  failureOf,
  isChoiceAvailable,
  isChoiceVisible,
  moveTo,
  progressOf,
  solvePuzzle,
} from "@/lib/engine";
import { resolveChoiceLabel, resolveClue } from "@/lib/rules";
import {
  ANCHOR_NOTE,
  RECOVER_NOTE,
  contentStage,
  moonGlyph,
  sanityClass,
  sanityLevel,
  sanityNote,
  sanityState,
} from "@/lib/sanity";
import { routeOf } from "@/lib/route";
import {
  clearAuto,
  deleteManual,
  formatTime,
  readAlbum,
  readSaves,
  saveAuto,
  saveManual,
} from "@/lib/save";
import { unlockEnding } from "@/lib/save";
import type { Choice, GameState } from "@/lib/types";

function GameBody() {
  const params = useSearchParams();
  const [state, setState] = useState<GameState>(() => createState(START_NODE));
  const [history, setHistory] = useState<GameState[]>([]);
  const [albumCount, setAlbumCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [showClues, setShowClues] = useState(false);
  const [showSaves, setShowSaves] = useState(false);
  const [puzzleInput, setPuzzleInput] = useState("");
  const [puzzleSelected, setPuzzleSelected] = useState<string[]>([]);
  const [puzzleMsg, setPuzzleMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savesTick, setSavesTick] = useState(0);
  const [ready, setReady] = useState(false);
  const prevLevelRef = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  /* 初始化：深链跳转 或 继续存档 或 新开局 */
  useEffect(() => {
    setAlbumCount(readAlbum().length);
    const deepNode = params.get("node");
    if (deepNode && Object.prototype.hasOwnProperty.call(STORY, deepNode)) {
      const deepState = moveTo(createState(START_NODE), STORY, deepNode, { free: true });
      setState(deepState);
      setHistory([]);
      setPuzzleMsg(null);
      setPuzzleSelected([]);
      setPuzzleInput("");
      prevLevelRef.current = sanityLevel(deepState.sanity);
      setReady(true);
      return;
    }
    const shouldContinue = params.get("continue") === "1";
    if (shouldContinue) {
      const auto = readSaves().auto;
      if (auto && Object.prototype.hasOwnProperty.call(STORY, auto.state.nodeId)) {
        setState(auto.state);
        setHistory([]);
        setPuzzleMsg(null);
        setPuzzleSelected([]);
        setPuzzleInput("");
        prevLevelRef.current = sanityLevel(auto.state.sanity);
        setReady(true);
        return;
      }
    }
    const fresh = moveTo(createState(START_NODE), STORY, START_NODE, { free: true });
    setState(fresh);
    setHistory([]);
    setPuzzleMsg(null);
    setPuzzleSelected([]);
    setPuzzleInput("");
    prevLevelRef.current = sanityLevel(fresh.sanity);
    setReady(true);
  }, [params]);

  const node = STORY[state.nodeId] ?? STORY[START_NODE];
  const moon = sanityState(state.sanity);
  const route = routeOf(state);
  const ending = node.ending ? ENDINGS[node.ending] : null;
  const stageNow = contentStage(state.sanity, state.anchorActive);
  const anyEnding = albumCount > 0;

  /* 监听月相变化提示 + 自动存档 + 结局解锁 */
  useEffect(() => {
    if (!ready) return;
    const lvl = sanityLevel(state.sanity);
    const prev = prevLevelRef.current;
    if (lvl !== prev) {
      if (lvl > prev) {
        const note = sanityNote(lvl);
        if (note) flash(note);
      } else if (prev > lvl && lvl < 5) {
        flash(RECOVER_NOTE);
      }
      prevLevelRef.current = lvl;
    }

    if (ending) {
      const isNew = unlockEnding(node.ending!);
      clearAuto();
      const updatedCount = readAlbum().length;
      setAlbumCount(updatedCount);
      if (isNew && updatedCount === 1) {
        flash("首次完成结局！特殊分支「水镜线 / 月蚀线」已解锁。");
      }
    } else {
      saveAuto(state, node.title);
    }
  }, [state, node, ending, ready, flash]);

  /* 理智归零强制触发月蚀吞没 */
  useEffect(() => {
    if (!ready || ending) return;
    const failId = failureOf(state);
    if (failId && STORY[failId]) {
      setState((cur) => moveTo(cur, STORY, failId, { free: true }));
    }
  }, [state, ending, ready]);

  const resolvedClues = useMemo(
    () => state.clues.map((id) => resolveClue(id, CLUES, state)),
    [state],
  );

  const tamperedCountNow = useMemo(
    () => resolvedClues.filter((c) => c.tamperedUnderMoon).length,
    [resolvedClues],
  );

  const saves = useMemo(() => {
    void savesTick;
    return readSaves();
  }, [savesTick]);

  const handleChoose = (c: Choice) => {
    if (!isChoiceAvailable(state, c, { anyEnding })) {
      flash(c.lockedHint ?? "当前条件未满足。");
      return;
    }
    setHistory((h) => [...h, state]);
    setPuzzleMsg(null);
    setPuzzleSelected([]);
    setPuzzleInput("");
    setState(choose(state, STORY, c, { anyEnding }));
  };

  const handleNext = () => {
    if (!node.next) return;
    setHistory((h) => [...h, state]);
    setPuzzleMsg(null);
    setPuzzleSelected([]);
    setPuzzleInput("");
    setState(moveTo(state, STORY, node.next));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    const nextUndo = state.undoCount + 1;
    setState({ ...prev, undoCount: nextUndo });
    setPuzzleMsg(null);
    setPuzzleSelected([]);
    if (nextUndo === 3) {
      flash("……你刚才，是不是翻回了上一页？纸页好像记住你的动作了。");
    } else if (nextUndo === 5) {
      flash("别再翻了。排班表角落的回钩，和你刚才涂改时一模一样。");
    }
  };

  const handleToggleAnchor = () => {
    if (state.anchorActive) {
      setState(deactivateAnchor(state));
      flash("你松开了地图虚线，月光再次落回纸面。");
      return;
    }
    const res = activateAnchor(state, CLUES);
    if (!res.ok) {
      flash("地图虚线已经被月光浸得发白，校准次数用完了。");
      return;
    }
    setState(res.state);
    if (res.detected > 0) {
      flash(`${ANCHOR_NOTE}（识破 ${res.detected} 处被改写的规则！）`);
    } else {
      flash(`${ANCHOR_NOTE}（当前没有规则被篡改）`);
    }
  };

  const handleSpotToggle = (key: string) => {
    setPuzzleSelected((cur) =>
      cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
    );
  };

  const handlePuzzleSubmit = () => {
    if (!node.puzzle) return;
    const raw =
      node.puzzle.kind === "spot-diff" || node.puzzle.kind === "assemble"
        ? puzzleSelected.join("|")
        : puzzleInput;
    const res = solvePuzzle(state, STORY, node, raw);
    setPuzzleMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      setHistory((h) => [...h, state]);
      setPuzzleSelected([]);
      setPuzzleInput("");
      flash(res.message);
    }
    setState(res.state);
  };

  const handleRestart = () => {
    setHistory([]);
    setPuzzleMsg(null);
    setPuzzleSelected([]);
    setPuzzleInput("");
    const fresh = moveTo(createState(START_NODE), STORY, START_NODE, { free: true });
    setState(fresh);
    prevLevelRef.current = sanityLevel(fresh.sanity);
    flash("回到 22:00，重新推开值班室的门。");
  };

  const mainClass = `game-shell ${sanityClass(state.sanity, state.anchorActive)} mood-${node.mood ?? "desk"}`;
  const progress = progressOf(state, Object.keys(STORY).length);

  return (
    <main className={mainClass}>
      <div className="moon-vignette" aria-hidden />

      {/* 顶部状态栏 */}
      <header className="hud">
        <div className="hud-left">
          <Link href="/" className="hud-home" title="返回封面">
            月蚀
          </Link>
          <span className="hud-meta">
            Ch.{node.chapter} · {node.time ?? "--:--"} · {node.place}
          </span>
          {route ? (
            <span className={`route-badge ${route.special ? "special" : route.hidden ? "hidden" : ""}`}>
              {route.label}
            </span>
          ) : null}
        </div>

        <div className="hud-right">
          <div className="san-box" title="理智值（SAN）越低，月相越满，规则越容易被篡改">
            <span className="moon-glyph">{moonGlyph(moon.phase)}</span>
            <span className="san-label">{moon.label}</span>
            <span className="san-val">{state.sanity}</span>
          </div>
          <button
            className={`hud-btn anchor-btn ${state.anchorActive ? "active" : ""}`}
            onClick={handleToggleAnchor}
            title="握住哑光地图虚线，短暂还原被月光改写的规则原文"
          >
            {state.anchorActive ? "松开虚线" : `握住虚线 (${state.anchorCharges})`}
          </button>
          <button
            className={`hud-btn ${tamperedCountNow > 0 && !state.anchorActive ? "pulse-hint" : ""}`}
            onClick={() => setShowClues(true)}
          >
            线索 <em>{state.clues.length}</em>
          </button>
          <button className="hud-btn" onClick={() => setShowSaves(true)}>
            存档
          </button>
        </div>
      </header>

      <div className="progress-track" aria-hidden>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {toast ? <div className="toast">{toast}</div> : null}

      {/* 主剧情面板 */}
      <section className="stage">
        {ending ? (
          <article className="ending-panel">
            <div className="ending-panel-top">
              <span className="ending-code">{ending.code}</span>
              <span className={`grade grade-${ending.grade.toLowerCase()}`}>{ending.grade}</span>
            </div>
            <h2>{ending.title}</h2>
            <p className="ending-desc">{ending.desc}</p>
            <div className="story-text">
              {ending.text.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <div className="ending-actions">
              <button className="btn primary" onClick={handleRestart}>
                重新入园
              </button>
              <Link className="btn" href="/gallery">
                查看图鉴 ({albumCount}/{Object.keys(ENDINGS).length})
              </Link>
              <Link className="btn ghost" href="/">
                返回封面
              </Link>
            </div>
          </article>
        ) : (
          <article className="node-card">
            <div className="node-head">
              <h1>{node.title}</h1>
              {state.anchorActive ? (
                <span className="anchor-pill">暗墨校准中 · 原文已还原</span>
              ) : stageNow !== "clear" ? (
                <span className="moon-pill">
                  {stageNow === "warped" ? "月光微侵 · 注意字迹变化" : "满月高污染 · 谨慎辨别"}
                </span>
              ) : null}
            </div>

            <div className="story-text">
              {node.text.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
              {node.corruptWhisper && stageNow !== "clear" ? (
                <p className="whisper">{node.corruptWhisper}</p>
              ) : null}
            </div>

            {/* 谜题区域 */}
            {node.puzzle ? (
              <div className="puzzle-box">
                <p className="puzzle-prompt">{node.puzzle.prompt}</p>

                {node.puzzle.kind === "spot-diff" && node.puzzle.options ? (
                  <div className="puzzle-options">
                    {node.puzzle.options.map((opt) => {
                      const picked = puzzleSelected.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          className={`puzzle-opt ${picked ? "picked" : ""}`}
                          onClick={() => handleSpotToggle(opt.key)}
                        >
                          <span className="opt-key">{opt.key}</span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : node.puzzle.kind === "input" ? (
                  <input
                    className="puzzle-input"
                    value={puzzleInput}
                    maxLength={node.puzzle.length ?? 8}
                    onChange={(e) => setPuzzleInput(e.target.value)}
                    placeholder="输入答案"
                  />
                ) : null}

                <div className="puzzle-actions">
                  <button className="btn primary" onClick={handlePuzzleSubmit}>
                    提交校验
                  </button>
                  {node.puzzle.kind === "spot-diff" ? (
                    <span className="puzzle-count">
                      已选 {puzzleSelected.length}
                      {node.puzzle.selectCount ? ` / ${node.puzzle.selectCount}` : ""} 项
                    </span>
                  ) : null}
                </div>
                {puzzleMsg ? (
                  <p className={`puzzle-msg ${puzzleMsg.ok ? "ok" : "fail"}`}>
                    {puzzleMsg.text}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* 选项列表 */}
            <div className="choices">
              {node.choices?.map((c, idx) => {
                if (!isChoiceVisible(state, c)) return null;
                const avail = isChoiceAvailable(state, c, { anyEnding });
                const label = resolveChoiceLabel(c, state);
                return (
                  <button
                    key={idx}
                    className={`choice ${avail ? "" : "locked"} ${c.corruptOnly ? "corrupt" : ""} ${c.special ? "special" : ""}`}
                    onClick={() => handleChoose(c)}
                  >
                    <div className="choice-top">
                      <span className="choice-label">{label}</span>
                      {c.special && c.branch ? (
                        <span className="choice-tag gold">
                          特殊分支 · {c.branch} · {avail ? "已解锁" : "未解锁"}
                        </span>
                      ) : c.tag ? (
                        <span className={`choice-tag ${c.corruptOnly ? "silver" : ""}`}>
                          {c.tag}
                        </span>
                      ) : null}
                    </div>
                    {!avail && c.lockedHint ? (
                      <div className="choice-hint lock">🔒 {c.lockedHint}</div>
                    ) : c.hint ? (
                      <div className="choice-hint">{c.hint}</div>
                    ) : null}
                  </button>
                );
              })}

              {node.next ? (
                <button className="btn primary next-btn" onClick={handleNext}>
                  继续 →
                </button>
              ) : null}
            </div>
          </article>
        )}
      </section>

      {/* 底栏 */}
      <footer className="foot-bar">
        <button className="foot-btn" onClick={handleUndo} disabled={history.length === 0}>
          ← 回到上一步{state.undoCount > 0 ? ` (${state.undoCount})` : ""}
        </button>
        <span className="foot-stat">
          已识破篡改：{state.detectedTamperCount} 次
        </span>
        <button className="foot-btn" onClick={handleRestart}>
          重开
        </button>
      </footer>

      {/* 线索本抽屉（核心：第四类动态文本对比） */}
      {showClues ? (
        <div className="modal-backdrop" onClick={() => setShowClues(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <h3>值班线索本 ({resolvedClues.length})</h3>
                <p className="drawer-sub">
                  {state.anchorActive
                    ? "当前正握住虚线：所有规则已还原为清醒原文。"
                    : `当前月相：${moon.label}（${stageNow === "clear" ? "墨迹稳定" : "部分规则可能已被月光静默改写"}）`}
                </p>
              </div>
              <button className="hud-btn" onClick={() => setShowClues(false)}>
                关闭
              </button>
            </div>
            <div className="drawer-actions">
              <button
                className={`hud-btn anchor-btn ${state.anchorActive ? "active" : ""}`}
                onClick={handleToggleAnchor}
              >
                {state.anchorActive ? "松开虚线" : `握住虚线校验原文 (剩 ${state.anchorCharges} 次)`}
              </button>
            </div>
            <div className="clue-list">
              {resolvedClues.length === 0 ? (
                <p className="empty">暂无线索。</p>
              ) : (
                resolvedClues.map((c) => (
                  <article
                    key={c.id}
                    className={`clue-card ${c.revealedDiff ? "diff" : c.showingTampered ? "tampered" : ""}`}
                  >
                    <div className="clue-top">
                      <h4>{c.title}</h4>
                      <span className="clue-kind">
                        {c.revealedDiff
                          ? "已识破篡改"
                          : c.kind === "rule"
                            ? "守则"
                            : c.kind === "archive"
                              ? "档案"
                              : c.kind === "scrap"
                                ? "残片"
                                : "证据"}
                      </span>
                    </div>
                    <div className="clue-body">
                      {c.body.split("\n").map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    {c.revealedDiff && c.moonBody ? (
                      <div className="clue-diff">
                        <span className="diff-label">月光改写后的版本：</span>
                        <p className="diff-old">{c.moonBody.replace(/\n/g, " / ")}</p>
                      </div>
                    ) : null}
                    {c.tamperHint ? <p className="clue-hint">{c.tamperHint}</p> : null}
                  </article>
                ))
              )}
            </div>
          </aside>
        </div>
      ) : null}

      {/* 存档抽屉 */}
      {showSaves ? (
        <div className="modal-backdrop" onClick={() => setShowSaves(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h3>本地存档</h3>
              <button className="hud-btn" onClick={() => setShowSaves(false)}>
                关闭
              </button>
            </div>
            <div className="save-list">
              {[0, 1, 2].map((i) => {
                const idx = i as 0 | 1 | 2;
                const slot = saves.manual[idx];
                return (
                  <div key={i} className="save-slot">
                    <div>
                      <b>存档位 {i + 1}</b>
                      <p>
                        {slot
                          ? `${slot.nodeTitle} · SAN ${slot.state.sanity} · ${formatTime(slot.at)}`
                          : "空"}
                      </p>
                    </div>
                    <div className="save-actions">
                      <button
                        className="hud-btn"
                        onClick={() => {
                          saveManual(idx, state, node.title);
                          setSavesTick((t) => t + 1);
                          flash(`已写入存档位 ${i + 1}`);
                        }}
                      >
                        保存
                      </button>
                      {slot ? (
                        <>
                          <button
                            className="hud-btn"
                            onClick={() => {
                              if (!Object.prototype.hasOwnProperty.call(STORY, slot.state.nodeId)) {
                                flash("该存档对应的剧情节点已更新，无法读取。");
                                return;
                              }
                              setState(slot.state);
                              prevLevelRef.current = sanityLevel(slot.state.sanity);
                              setHistory([]);
                              setPuzzleMsg(null);
                              setPuzzleSelected([]);
                              setPuzzleInput("");
                              setShowSaves(false);
                              flash(`已读取存档位 ${i + 1}`);
                            }}
                          >
                            读取
                          </button>
                          <button
                            className="hud-btn danger"
                            onClick={() => {
                              deleteManual(idx);
                              setSavesTick((t) => t + 1);
                            }}
                          >
                            删除
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      ) : null}
    </main>
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={<main className="shell home"><p className="lede">正在推开值班室的门…</p></main>}>
      <GameBody />
    </Suspense>
  );
}
