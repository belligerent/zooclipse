import type { GameState } from "./types";

/**
 * 四条剧情路线（1 主 + 2 特殊解锁 + 1 高污染隐藏）：
 * - 巡园线：按夜班职责巡查各区，守住强灯与 4 头白狮（默认主线）
 * - 月蚀线：特殊分支（任意结局解锁），直面旧签名与海洋馆遮光幕，制造人工月蚀
 * - 水镜线：特殊分支（任意结局解锁），跟随红衣阿沉查明干涸水母与封月真相
 * - 满月线：高污染隐藏线，顺从月光与黑衣人诱导，滑向同化
 */
export type RouteKey = "watch" | "eclipse" | "mirror" | "fullmoon";

export interface RouteInfo {
  key: RouteKey;
  label: string;
  desc: string;
  special?: boolean;
  hidden?: boolean;
}

export const ROUTES: Record<RouteKey, RouteInfo> = {
  watch: {
    key: "watch",
    label: "巡园线",
    desc: "留在地面园区完成闭园巡查，守住强灯与 4 头白狮子。",
  },
  eclipse: {
    key: "eclipse",
    label: "月蚀线",
    desc: "特殊分支（任意结局解锁）：追查旧签名与遮光幕，在 03:00 制造人工月蚀，与清醒的月姐面对面。",
    special: true,
  },
  mirror: {
    key: "mirror",
    label: "水镜线",
    desc: "特殊分支（任意结局解锁）：携旧票潜入海洋馆深水区，与红衣阿沉查清干涸水母的真相。",
    special: true,
  },
  fullmoon: {
    key: "fullmoon",
    label: "满月线",
    desc: "隐藏线：在极低理智下顺从月光改写的守则，听见越来越温柔的呼唤。",
    hidden: true,
  },
};

export const ROUTE_LIST: RouteInfo[] = [
  ROUTES.watch,
  ROUTES.eclipse,
  ROUTES.mirror,
  ROUTES.fullmoon,
];

export function routeOf(state: GameState): RouteInfo | null {
  if (state.flags.mirror_route && state.flags.eclipse_route) {
    // 旧票仍留在线索本里。越过检票口直上档案间后，已来不及约定锁阀。
    if (state.clues.includes("eclipse_switch") && !state.flags.valve_ready) return ROUTES.eclipse;
    if (state.nodeId === "end_red_shift") return ROUTES.mirror;
    return { ...ROUTES.mirror, label: "水镜线 · 月蚀线" };
  }
  // 从草坪挣脱后仍保留满月线经历，拿到旧票时显示当前水镜线。
  if (state.flags.mirror_route) return ROUTES.mirror;
  if (state.flags.eclipse_route) return ROUTES.eclipse;
  if (state.flags.fullmoon_route) return ROUTES.fullmoon;
  if (
    state.flags.left_desk ||
    state.flags.visited_rabbit ||
    state.flags.visited_elephant ||
    state.flags.visited_lion
  ) {
    return ROUTES.watch;
  }
  return null;
}
