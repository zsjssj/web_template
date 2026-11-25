import * as Three from 'three';
export function initRaycaster(): Three.Raycaster {
  let raycaster = new Three.Raycaster();
  raycaster.near = 0.1;
  raycaster.far = 10000.0;
  return raycaster;
}

export function initNormalShow() {
  let planeGeo = new Three.CircleGeometry(0.3, 64);
  let textureLoader = new Three.TextureLoader();
  let texture = textureLoader.load('pointer.png');
  let material = new Three.MeshBasicMaterial({ map: texture, side: Three.DoubleSide });
  let plane = new Three.Mesh(planeGeo, material);
  plane.visible = false;
  return plane;
}
