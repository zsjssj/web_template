import * as Three from "three";
export const default_camera_pos = new Three.Vector3(50, 50, 10); //默认相机位置
export function initCamera(w: number, h: number) {
  let camera = new Three.PerspectiveCamera(50, w / h, 0.1, 10000);
  camera.position.copy(default_camera_pos);
  return camera;
}
