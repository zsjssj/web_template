import { type GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import * as Three from "three";
import { Viewer } from "./index";

export function initGltfLoader() {
  let dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  dracoLoader.preload();
  let gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  return gltfLoader;
}
export async function init_hdrLoader(viewer: Viewer) {
  const loader = new HDRLoader();
  const envMap = await loader.loadAsync("/bg.hdr");
  envMap.mapping = Three.EquirectangularReflectionMapping;
  viewer.scene.environment = envMap; // 👉 提供环境反射（关键）
  viewer.scene.environmentRotation = new Three.Euler(Math.PI, 0, 0);
  //降低环境反射强度
  viewer.scene.environmentIntensity = 0.5; // 👉 调整环境反射强度（可选） --- IGNORE ---
  viewer.scene.background = new Three.Color(0x2c303c); // 👉 设置背景色与地面一致，增强沉浸感（可选） --- IGNORE ---
  // ktx2Loader.load("/bg.ktx2", (envMap) => {});
}

export const gltfLoader = initGltfLoader();

export type { GLTFLoader, GLTF };
