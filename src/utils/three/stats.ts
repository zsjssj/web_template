import Stats from "three/examples/jsm/libs/stats.module.js";

export function initStats() {
  let stats = new Stats();
  stats.showPanel(0); // 0: fps, 1: ms, 2: mb, 3+: custom
  let style = "position:absolute;top:0.25rem;right:0.25rem;z-index:999;";
  stats.dom.setAttribute("style", style);
  return stats;
}

export type { Stats };
