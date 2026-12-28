import * as Three from 'three';
import { SplatMesh, SplatLoader } from '@sparkjsdev/spark';
import { CSS2DObject } from './render.js';
import { gltfLoader, type GLTF } from '@/utils/three/Loader.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

//通过三个向量计算三角形面积
export function AreaOfTriangle(p1: Three.Vector3, p2: Three.Vector3, p3: Three.Vector3): number {
  let v1 = new Three.Vector3().subVectors(p1, p2);
  let v2 = new Three.Vector3().subVectors(p1, p3);
  let s = new Three.Vector3().crossVectors(v1, v2).length() / 2;
  return s;
}

//计算两个向量的中点向量
export function computeMidpoint(vector1: Three.Vector3, vector2: Three.Vector3): Three.Vector3 {
  let midpoint = new Three.Vector3().addVectors(vector1, vector2).divideScalar(2);
  return midpoint;
}

//创建箭头
export function createArrow(p: Three.Vector3, dir: Three.Vector3): Three.Mesh {
  let L = 10;
  let h = L / 20;
  let geometry = new Three.CylinderGeometry(0, L / 200, h);
  geometry.translate(0, -h / 2, 0);
  let material = new Three.MeshBasicMaterial({ color: 0x00ffff });
  let mesh = new Three.Mesh(geometry, material);
  let quaternion = new Three.Quaternion();
  quaternion.setFromUnitVectors(new Three.Vector3(0, 1, 0), dir);
  mesh.quaternion.multiply(quaternion);
  mesh.position.copy(p);
  return mesh;
}

//创建点
export function createPoint([x, y, z]: [number, number, number], size?: number, color?: number): Three.Points {
  let pointGeometry = new Three.BufferGeometry();
  let positions = new Float32Array([x, y, z]); // 点的位置坐标
  pointGeometry.setAttribute('position', new Three.BufferAttribute(positions, 3));
  let pointMaterial = new Three.PointsMaterial({ color: color || 0xff0000, size: size || 0.2 });
  let point = new Three.Points(pointGeometry, pointMaterial);
  return point;
}

export function roundFun(value: number, n: number) {
  return Math.round(value * Math.pow(10, n)) / Math.pow(10, n);
}

//创建相机模型
export function createCameraModel_func(name: string, porition: [number, number, number] = [0, 0, 0], quaternion: [number, number, number, number] = [0, 0, 0, 0]) {
  let geometry = new Three.ConeGeometry(1, 1, 4);
  let edges = new Three.EdgesGeometry(geometry);
  let lineMaterial = new Three.LineBasicMaterial({ color: 0xff0000 });
  let lineSegments = new Three.LineSegments(edges, lineMaterial);
  let currentQuaternion = new Three.Quaternion(...quaternion);
  let [additionalQuaternion1, additionalQuaternion2] = [new Three.Quaternion(), new Three.Quaternion()];
  additionalQuaternion1.setFromEuler(new Three.Euler(-Math.PI / 2, (2 * Math.PI) / 3, 0));
  additionalQuaternion2.setFromEuler(new Three.Euler(0, Math.PI, -Math.PI / 12));
  let [currentQuaternion1, currentQuaternion2] = [currentQuaternion.clone(), currentQuaternion.clone()];
  currentQuaternion1.multiplyQuaternions(currentQuaternion1, additionalQuaternion1);
  currentQuaternion2.multiplyQuaternions(currentQuaternion2, additionalQuaternion2);
  lineSegments.userData.quaternion = currentQuaternion2;
  lineSegments.quaternion.copy(currentQuaternion1);
  lineSegments.position.set(porition[0], porition[1], porition[2]);
  lineSegments.name = name;
  return lineSegments;
}

export type Type_LoadModel = { type: number; data: any; ele: any };

export const loadProgress = ref<string>('');
const loader = new SplatLoader();
/**
 * 创建高斯模型
 * @param option 模型参数
 * @returns Promise<Type_LoadModel>
 */
export function addSplatMesh(option: { url?: string; name: string; fileBytes?: Uint8Array | ArrayBuffer }): Promise<Type_LoadModel> {
  return new Promise((resolve, reject) => {
    loadProgress.value = '';
    loader
      .loadAsync(option.url!, (event) => {
        if (event.type === 'progress') {
          const progress = event.lengthComputable ? `${((event.loaded / event.total) * 100).toFixed(2)}%` : `${event.loaded} bytes`;
          loadProgress.value = progress;
        }
      })
      .then((packedSplats: any) => {
        const splatMesh = new SplatMesh({ packedSplats });
        resolve({ type: MODEL_TYPE.ply, data: splatMesh, ele: null });
      })
      .catch((error) => {
        reject(error);
      });
  });
}

type Func_HandleChild = (child: GLTF) => void;
/**
 * 添加glb模型
 * @param option 模型参数
 * @param handle_func 对加载的模型的处理函数
 * @returns Promise<Type_LoadModel>
 */
export function addGLB(option: { url: string; name: string }, handle_func?: Func_HandleChild): Promise<Type_LoadModel> {
  return new Promise((resolve, reject) => {
    let func =
      handle_func ??
      function (gltf: GLTF) {
        gltf.scene.traverse((child) => {
          if (child instanceof Three.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        gltf.scene.name = option.name;
      };
    gltfLoader.load(
      option.url,
      (gltf) => {
        func(gltf);
        resolve({ type: MODEL_TYPE.glb, data: gltf.scene, ele: null });
      },
      undefined,
      (error) => {
        reject(error);
      }
    );
  });
}

export type LabelDiv = {
  id: string;
  name?: string;
  position?: Three.Vector3;
  text?: string;
  img?: string;
  width?: string;
  height?: string;
  className?: string;
};
/**
 * 创建标签div
 * @param param 标签参数
 * @returns CSS2DObject 标签对象
 */
export function createLabelDiv(data: LabelDiv) {
  const div = document.createElement('div');
  div.id = data.id;
  div.className = data.className ?? 'threeLabelDom';
  if (data.width) div.style.width = data.width;
  if (data.height) div.style.height = data.height;
  if (data.text) div.textContent = data.text;
  if (data.img) {
    div.style.backgroundImage = `url(${data.img})`;
    div.style.backgroundSize = '100% 100%';
  }
  const tag = new CSS2DObject(div);
  if (data.name) tag.name = data.name;
  if (data.position) tag.position.copy(data.position);
  return tag;
}

export function createLabelDiv2(data: LabelDiv, dom: HTMLElement) {
  const tag = new CSS2DObject(dom);
  (dom as any).__objectPos = data.position; // 将位置数据存储在 DOM 元素上，供后续使用
  (dom as any).__css2dObject = tag; // 反向引用 CSS2DObject，便于按需调整 renderOrder（层级）
  if (data.name) tag.name = data.name;
  if (data.position) tag.position.copy(data.position);
  return tag;
}

/**
 * 从任意子元素向上查找所属的标签根元素（即绑定了 CSS2DObject 的元素）
 * @param el 事件目标元素
 */
export function findLabelRoot(el: HTMLElement | null): HTMLElement | null {
  let node: HTMLElement | null = el;
  while (node) {
    if ((node as any).__css2dObject) return node;
    node = node.parentElement;
  }
  return null;
}

/**
 * CSS2DRenderer 每帧会依据 renderOrder + 相机距离重写元素的 zIndex，
 * 因此临时置顶必须通过 renderOrder 实现，直接改 CSS z-index 会被覆盖。
 */
const LABEL_FRONT_RENDER_ORDER = 1;
let activeFrontLabel: CSS2DObject | null = null;

/** 将指定标签临时置顶（同一时刻只保留一个置顶标签） */
export function bringLabelToFront(el: HTMLElement | null) {
  const root = findLabelRoot(el);
  const target = (root as any)?.__css2dObject as CSS2DObject | undefined;
  if (activeFrontLabel && activeFrontLabel !== target) activeFrontLabel.renderOrder = 0;
  activeFrontLabel = null;
  if (!target) return;
  target.renderOrder = LABEL_FRONT_RENDER_ORDER;
  activeFrontLabel = target;
}

/** 取消当前标签的置顶，恢复按距离排序 */
export function resetLabelFront() {
  if (activeFrontLabel) activeFrontLabel.renderOrder = 0;
  activeFrontLabel = null;
}

//创建反射面
export function createReflector(width: number, height: number) {
  let y = -1; // 反射面位置，微微降低以避免z-fighting
  const planeGeo = new Three.PlaneGeometry(width, height);
  const ground = new Three.Mesh(
    planeGeo,
    new Three.MeshStandardMaterial({
      color: 0x2c303c, // 灰色基底
      roughness: 0.85, // 高粗糙 → 模糊反射感
      metalness: 0.0, // 非金属地面
      transparent: true,
      opacity: 0.9, // 压低 Reflector 的“镜子感”
      envMapIntensity: 1.0
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = y; // 微微降低位置，避免z-fighting
  ground.userData.no_dblClick = true; // 添加标记，禁止双击交互
  const reflector = new Reflector(planeGeo, {
    color: 0x111111, // 👉 越暗，反射越弱（关键）
    textureWidth: 512, // 👉 控制模糊/性能
    textureHeight: 512,
    clipBias: 0.003
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = y - 0.1;
  reflector.userData.no_dblClick = true; // 添加标记，禁止双击交互

  function disposeReflector() {
    reflector.geometry.dispose();
    if (Array.isArray(reflector.material)) reflector.material.forEach((mat) => mat.dispose());
    else reflector.material.dispose();
    ground.geometry.dispose();
    if (Array.isArray(ground.material)) ground.material.forEach((mat) => mat.dispose());
    else ground.material.dispose();
  }

  return { ground, reflector, disposeReflector };
}
