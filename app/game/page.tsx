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
  RECOVER_NOTE,
  contentStage,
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
  syncAchievements,
  unlockEnding,
} from "@/lib/save";
import type { Choice, GameState } from "@/lib/types";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { ShiftNotices } from "./ShiftNotices";
import { Crest, Icon } from "../Insignia";
import { Panorama } from "./Panorama";
import { WheelMark } from "./WheelMark";
import { SanityDial } from "./SanityDial";
import "./shift.css";
import { Archive } from "../achievements/Archive";

const MOON_LADY = ACHIEVEMENTS.moon_lady.title;

function GameBody() {
  const params = useSearchParams();
  const [state, setState] = useState<GameState>(() => createState(START_NODE));
  const [history, setHistory] = useState<GameState[]>([]);
  const [albumCount, setAlbumCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [showClues, setShowClues] = useState(false);
  const [checkedClear, setCheckedClear] = useState(false);
  const clueDrawer = useRef<HTMLElement>(null);
  const archive = useRef<HTMLDialogElement>(null);
  const [showArchive, setShowArchive] = useState(false);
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
    syncAchievements();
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
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [node.id]);

  useEffect(() => {
    if (!showClues && !showSaves) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || archive.current?.open) return;
      setShowClues(false);
      setShowSaves(false);
    };
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [showClues, showSaves]);

  const moon = sanityState(state.sanity);
  const route = routeOf(state);
  const ending = node.ending ? ENDINGS[node.ending] : null;
  // END 04 由两章共用。饮料店触发时保留饮用地点和时间。
  const scene = node.ending === "rabbit_laugh" && state.visited.includes("drink_shop")
    ? (state.visited.includes("drink_offer") ? STORY.drink_offer : STORY.drink_shop)
    : node;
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
      const isNew = state.flags.started && unlockEnding(node.ending!);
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

  /* 理智归零强制触发银潮吞没 */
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

  const tamperedCountNow = resolvedClues.filter(c => c.tamperedUnderMoon).length;
  const anchorResult = tamperedCountNow
    ? `已还原 ${tamperedCountNow} 条守则`
    : resolvedClues.some(c => c.kind === "rule") ? "守则已是原文" : "尚未收集守则";
  const canReview = state.anchorCalibrated && tamperedCountNow > 0;
  const needsInk = tamperedCountNow > 0 && !canReview && !state.anchorActive;
  const anchorHint = canReview ? "本幕已校验，复查不消耗暗墨。"
    : !tamperedCountNow ? "没有改写，不消耗暗墨。"
    : state.anchorCharges ? "本幕首次校验消耗 1 次暗墨，之后可免费复查。"
    : "暗墨已用尽，暂时无法校验。";
  const anchorLabel = state.anchorActive ? "松开虚线" : canReview ? "免费复查" : `握住虚线 (${state.anchorCharges})`;
  const displayedClues = state.anchorActive && tamperedCountNow
    ? [...resolvedClues].sort((a, b) => Number(b.revealedDiff) - Number(a.revealedDiff))
    : resolvedClues;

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
    setState({ ...prev, undoCount: nextUndo, shift: state.shift });
    setPuzzleMsg(null);
    setPuzzleSelected([]);
    setPuzzleInput("");
    if (nextUndo === 3) {
      flash("……你刚才，是不是翻回了上一页？纸页好像记住你的动作了。");
    } else if (nextUndo === 5) {
      flash("别再翻了。纸页边缘那些冷银回钩，怎么越看越让你手腕发紧？");
    }
  };

  const handleToggleAnchor = () => {
    if (state.anchorActive) {
      setState(deactivateAnchor(state));
      if (!showClues) flash("你松开了地图虚线，月光再次落回纸面。");
      return;
    }
    const res = activateAnchor(state, CLUES);
    if (!res.ok) {
      flash("地图虚线已经被月光浸得发白，校准次数用完了。");
      return;
    }
    if (!res.state.anchorActive) {
      if (showClues) setCheckedClear(true);
      else flash(`${anchorResult}。未消耗暗墨，剩余 ${state.anchorCharges} 次。`);
      return;
    }
    setState(res.state);
    setToast(null);
    setShowClues(true);
  };

  const handlePieceToggle = (key: string) => {
    setPuzzleMsg(null);
    if (node.puzzle?.kind === "spot-diff" && node.puzzle.selectCount === 1) {
      setPuzzleSelected([key]);
      return;
    }
    setPuzzleSelected((cur) =>
      cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
    );
  };

  const puzzle = node.puzzle;
  const readyToSubmit = puzzle?.kind === "assemble"
    ? puzzleSelected.length === (puzzle.slots ?? puzzle.pieces?.length)
    : puzzle?.kind === "spot-diff" && puzzle.selectCount === 1 ? puzzleSelected.length === 1
    : puzzle?.kind === "quiz" ? !!puzzleInput
    : puzzle?.kind === "input" ? puzzleInput.trim().length === (puzzle.length ?? puzzle.answer.length)
    : true;

  const handlePuzzleSubmit = () => {
    if (!node.puzzle || !readyToSubmit) return;
    const raw =
      node.puzzle.kind === "spot-diff" || node.puzzle.kind === "assemble"
        ? puzzleSelected.join("|")
        : puzzleInput;
    const res = solvePuzzle(state, STORY, node, raw);
    if (res.state.nodeId !== state.nodeId) {
      setHistory((h) => [...h, state]);
      setPuzzleSelected([]);
      setPuzzleInput("");
      setPuzzleMsg(null);
      if (res.ok) flash(res.message);
    } else {
      setPuzzleMsg({ ok: res.ok, text: res.message });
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
          <Link href="/" className="hud-home" title="返回封面" aria-label="月蚀动物园 · 返回封面">
            <Icon name="lamp" />月蚀
          </Link>
          <span className="hud-meta">
            <b>{scene.time ?? "--:--"}</b>{scene.place}
          </span>
          {route ? (
            <span className={`route-badge ${route.special ? "special" : route.hidden ? "hidden" : ""}`}>
              {route.label}
            </span>
          ) : null}
        </div>

        <div className="hud-right">
          <div className="san-box" title="理智值（SAN）越低，月相越满，规则越容易被篡改">
            <SanityDial value={state.sanity} />
            <span className="san-readout">
              <span className="san-label">{moon.label}</span>
              <span className="san-val">SAN {state.sanity}</span>
            </span>
            <span className={`moon-glyph phase-${moon.phase}`} aria-hidden />
          </div>
          <button
            className={`hud-btn anchor-btn ${state.anchorActive ? "active" : ""}`}
            onClick={handleToggleAnchor}
            aria-pressed={state.anchorActive}
            title={state.anchorActive ? "松开虚线，恢复当前月相下的字迹" : anchorHint}
          >
            <Icon name="map" />{anchorLabel}
          </button>
          <button
            className={`hud-btn ${tamperedCountNow > 0 && !state.anchorActive ? "pulse-hint" : ""}`}
            onClick={() => { setCheckedClear(false); setShowClues(true); }}
          >
            <Icon name="book" />线索 <em>{state.clues.length}</em>
          </button>
          <button className="hud-btn" onClick={() => setShowSaves(true)}>
            <Icon name="save" />存档
          </button>
        </div>
      </header>

      <div className="progress-track" aria-hidden>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {toast ? <div className="toast" role="status">{toast}</div> : null}
      {ready && <ShiftNotices state={state} open={showClues && !showArchive} drawer={clueDrawer} stage={stageNow} />}

      {ready && <Panorama id={node.id} title={node.title} />}

      {/* 主剧情面板 */}
      <section className="stage">
        {ending ? (
          <article className="ending-panel">
            <Crest />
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
            {ready && <Panorama id={node.id} title={ending.title + " · 尾声"} epilogue />}
            <div className="ending-actions">
              <button className="btn primary" onClick={handleRestart}>
                重新入园
              </button>
              <Link className="btn" href="/gallery">
                查看图鉴 ({albumCount}/{Object.keys(ENDINGS).length})
              </Link>
              <Link className="btn" href="/achievements">夜班成就</Link>
              <Link className="btn ghost" href="/">
                返回封面
              </Link>
            </div>
          </article>
        ) : (
          <article className={`node-card ${puzzle ? "with-puzzle" : ""}`}>
            <Crest />
            <div className="narrative">
              {state.flags.eclipse_active ? (
                <div className="eclipse-status">
                  <span>人工月蚀 · 03:00–03:03</span>
                  <span>{state.flags.valve_locked ? "回流阀已锁死" : "回流阀未锁死"}</span>
                </div>
              ) : null}
              <p className="chapter-mark">第{"一二三四五六"[scene.chapter - 1]}章</p>
              <div className="node-head">
                <h1>{node.title}</h1>
                {state.anchorActive ? (
                  <span className="anchor-pill">已握住虚线 · {anchorResult}</span>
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
            </div>

            {/* 谜题区域 */}
            {puzzle ? (
              <div className="puzzle-box">
                <p className="puzzle-prompt">{puzzle.prompt}</p>

                {puzzle.kind === "assemble" && puzzle.pieces ? (
                  <div className="puzzle-options">
                    <div className="assembly-order" aria-live="polite">
                      {puzzleSelected.length
                        ? puzzleSelected.map((id) => puzzle.pieces?.find((p) => p.id === id)?.text).join(" → ")
                        : "按顺序点选，再点一次可移除。"}
                    </div>
                    {puzzle.pieces.map((piece) => {
                      const order = puzzleSelected.indexOf(piece.id);
                      return (
                        <button key={piece.id} className={`puzzle-opt ${order >= 0 ? "picked" : ""}`}
                          aria-pressed={order >= 0} onClick={() => handlePieceToggle(piece.id)}>
                          <span className="opt-key">{order >= 0 ? order + 1 : "＋"}</span>
                          {piece.text}
                        </button>
                      );
                    })}
                  </div>
                ) : (puzzle.kind === "spot-diff" || puzzle.kind === "quiz") && puzzle.options ? (
                  <div className={`puzzle-options${puzzle.selectCount === 1 ? " compare-orders" : ""}`}>
                    {puzzle.options.map((opt) => {
                      const quiz = puzzle.kind === "quiz";
                      const picked = quiz ? puzzleInput === opt.key : puzzleSelected.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          className={`puzzle-opt ${picked ? "picked" : ""}`}
                          aria-pressed={picked}
                          onClick={() => quiz ? setPuzzleInput(opt.key) : handlePieceToggle(opt.key)}
                        >
                          <span className="opt-key">{opt.key}</span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : puzzle.kind === "input" ? (
                  <div className="lock-wheels" role="group" aria-label="四位黄铜字轮">
                    {Array.from({ length: puzzle.length ?? 4 }, (_, i) => (
                      <div className="lock-wheel" key={i}>
                        <WheelMark digit={puzzleInput[i]} />
                        {[1, -1].map(step => (
                          <button key={step} type="button"
                            aria-label={`第${i + 1}位${step > 0 ? "加一" : "减一"}，当前${puzzleInput[i] ?? "0"}`}
                            onClick={() => {
                              const digits = puzzleInput.padEnd(puzzle.length ?? 4, "0").split("");
                              digits[i] = String((Number(digits[i]) + step + 10) % 10);
                              setPuzzleInput(digits.join(""));
                              setPuzzleMsg(null);
                            }}>
                            <svg width="12" height="8" viewBox="0 0 12 8" fill="currentColor" aria-hidden>
                              <path d={step > 0 ? "M0 8 6 0 12 8Z" : "M0 0 6 8 12 0Z"} />
                            </svg>
                          </button>
                        ))}
                      </div>
                    ))}
                    <input
                      className="puzzle-input"
                      value={puzzleInput}
                      maxLength={puzzle.length ?? 4}
                      inputMode="numeric"
                      autoComplete="off"
                      aria-label="应急字轮密码"
                      onChange={(e) => {
                        setPuzzleInput(e.target.value.replace(/\D/g, ""));
                        setPuzzleMsg(null);
                      }}
                      onKeyDown={(e) => { if (e.key === "Enter") handlePuzzleSubmit(); }}
                    />
                  </div>
                ) : null}

                <div className="puzzle-actions">
                  <button className="btn primary" disabled={!readyToSubmit} onClick={handlePuzzleSubmit}>
                    {puzzle.kind === "input" ? "转动门把" : "提交校验"}
                  </button>
                  {puzzle.kind === "assemble" ? (
                    <>
                      <button className="hud-btn" disabled={!puzzleSelected.length}
                        onClick={() => { setPuzzleSelected([]); setPuzzleMsg(null); }}>
                        重新排列
                      </button>
                      <span className="puzzle-count">已拼 {puzzleSelected.length} / {puzzle.slots}</span>
                    </>
                  ) : puzzle.kind === "spot-diff" ? (
                    <span className="puzzle-count">
                      已选 {puzzleSelected.length}
                      {puzzle.selectCount ? ` / ${puzzle.selectCount}` : ""} 项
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
                      <div className="choice-hint lock"><Icon name="lock" /> {c.lockedHint}</div>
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
              {node.hint ? <p className="choice-hint">{node.hint}</p> : null}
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
          <aside className="drawer" ref={clueDrawer} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <h3>值班线索本 ({resolvedClues.length})</h3>
                <p className="drawer-sub" role="status">
                  {state.anchorActive ? (
                    <>
                      <strong>{anchorResult} · 暗墨剩 {state.anchorCharges} 次</strong>
                      {tamperedCountNow > 0 ? "划线处是月光改写的字句。本幕可免费复查。" : "没有可对照的改写。"}
                    </>
                  ) : checkedClear && !tamperedCountNow ? (
                    <strong>{anchorResult} · 未消耗暗墨</strong>
                  ) : (
                    <>{moon.label} · {stageNow === "clear" ? "墨迹稳定" : "守则可能已被月光改写"}。
                      {anchorHint}
                    </>
                  )}
                </p>
              </div>
              <button className="hud-btn" autoFocus onClick={() => setShowClues(false)}>
                关闭
              </button>
            </div>
            <div className="drawer-actions">
              <button className="hud-btn" onClick={() => {
                setShowArchive(true);
                archive.current?.showModal();
              }}>夜班成就</button>{" "}
              <button
                className={`hud-btn anchor-btn ${state.anchorActive ? "active" : ""}`}
                onClick={handleToggleAnchor}
                aria-pressed={state.anchorActive}
                disabled={needsInk && !state.anchorCharges}
              >
                {anchorLabel}
              </button>
            </div>
            <div className="clue-list">
              {resolvedClues.length === 0 ? (
                <p className="empty">暂无线索。</p>
              ) : (
                displayedClues.map((c) => (
                  <article
                    key={c.id}
                    className={`clue-card ${c.revealedDiff ? "diff" : c.showingTampered ? "tampered" : ""}`}
                  >
                    <div className="clue-top">
                      <h4>{c.title}</h4>
                      <span className="clue-kind">
                        {c.revealedDiff
                          ? "守则原文"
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
                      {c.body.split("\n").map((line, i) => {
                        const at = c.id === "lunar_folder" ? line.indexOf(MOON_LADY) : -1;
                        if (at < 0) return (
                          <p key={i} data-rule={i === 0 && CLUES[c.id].tamperable ? c.id : undefined}>{line}</p>
                        );
                        return (
                          <p key={i}>
                            {line.slice(0, at)}
                            <span className="archive-name">{MOON_LADY}</span>
                            {line.slice(at + MOON_LADY.length)}
                          </p>
                        );
                      })}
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

      <dialog className="archive-dialog" ref={archive} aria-label="夜班成就" onClose={() => setShowArchive(false)}>
        <button className="hud-btn" onClick={() => archive.current?.close()}>← 返回线索本</button>
        {showArchive && <Archive shift={state} />}
      </dialog>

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
    <Suspense fallback={<main className="shell"><p className="lede">正在推开值班室的门…</p></main>}>
      <GameBody />
    </Suspense>
  );
}
