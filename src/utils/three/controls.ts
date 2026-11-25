import * as Three from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function initOrbit(camera: Three.PerspectiveCamera, dom: HTMLElement) {
  const Orbit = new OrbitControls(camera, dom);
  Orbit.maxDistance = 10000;
  Orbit.minPolarAngle = 0; // 最低角度（0°）
  Orbit.maxPolarAngle = (Math.PI / 180) * 80; // 最高角度（60°）
  Orbit.enableDamping = true;
  Orbit.dampingFactor = 0.5;
  Orbit.panSpeed = 1;
  Orbit.zoomSpeed = 1;
  Orbit.update();
  return Orbit;
}

export type { OrbitControls };
