import * as Three from 'three';
import { ViewHelper } from 'three/examples/jsm/helpers/ViewHelper.js';

export function initAxesHelper(size: number = 5000) {
  let axesHelper = new Three.AxesHelper(size);
  axesHelper.position.set(0, 0.01, 0);
  axesHelper.name = 'axesHelper';
  axesHelper.userData.no_dblClick = true;
  return axesHelper;
}
export function initGridHelper() {
  let gridHelper = new Three.GridHelper(20000, 1000, new Three.Color(0x666666));
  gridHelper.name = 'gridHelper';
  gridHelper.userData.no_dblClick = true;
  return gridHelper;
}

export function initViewHelper(camera: Three.Camera, domElement: HTMLElement) {
  let viewHelper = new ViewHelper(camera, domElement);
  viewHelper.name = 'viewHelper';
  viewHelper.userData.no_dblClick = true;
  return viewHelper;
}

export type { ViewHelper };
