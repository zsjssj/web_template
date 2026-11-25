import * as Three from "three";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";

export function initRenderer(w: number, h: number): Three.WebGLRenderer {
  let option = { antialias: true, alpha: true, precision: "highp" };
  let renderer = new Three.WebGLRenderer(option);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = Three.PCFSoftShadowMap; // 柔和阴影
  // renderer.autoClear = false; //每次渲染之前清除颜色、深度和模板缓存
  renderer.setSize(w, h);
  return renderer;
}
export function initcss2Renderer(w: number, h: number): CSS2DRenderer {
  let css2Renderer = new CSS2DRenderer();
  css2Renderer.setSize(w, h);
  return css2Renderer;
}
export type { CSS2DRenderer, CSS3DRenderer };
export { CSS2DObject, CSS3DObject };
