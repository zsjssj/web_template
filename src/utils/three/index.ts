import * as Three from 'three';
import { SplatMesh, SparkRenderer } from '@sparkjsdev/spark';
import gsap from 'gsap';
import type { Object3DEventMap, Intersection, Object3D } from 'three';

import { initCamera, default_camera_pos } from './camera.js';
import { initRenderer, initcss2Renderer, type CSS2DRenderer } from './render.js';
import { initOrbit, type OrbitControls } from './controls.js';
import { initRaycaster } from './raycaster.js';
import { initStats, type Stats } from './stats.js';
import groupMangerC from '@/utils/groupManager.ts';

//创建splatMesh
type createSplatMesh_param = { url: string };
export function createSplatMesh(option: createSplatMesh_param): Promise<SplatMesh> {
  return new Promise((resolve, reject) => {
    try {
      const splatMesh = new SplatMesh({ url: option.url });
      // splatMesh.recolor = new Three.Color(0xffffff);
      // splatMesh.opacity = 2;
      resolve(splatMesh);
    } catch (error) {
      reject(error);
    }
  });
}

//动画过渡参数
type SmoothTransitionParam = {
  newTarget: Three.Vector3; //新的目标点
  duration?: number; //过渡持续时间，单位秒，默认为1秒
  camereY?: number; //相机高度，默认为当前相机高度
};

const groupList = [
  'group_light', //用于存放灯光的组
  'group_glb', //用于存放glb模型的组
  'group_glb_light', //用于存放glb模型中灯分类的组
  'group_glb_wind', //用于存放glb模型中空调分类相关的组
  'group_glb_wind_sprite', //用于存放出风口是否有风的标识的组
  'group_glb_power', //用于存放glb模型中强弱电井门分类的组
  'group_camera', //用于存放glb模型中摄像头分类的组
  'group_device', //用于存放glb模型中环境设备分类的组
  'group_power_label', //用于存放强弱电井门标签的组
  'group_splat', //用于高斯模型的组
  'group_ground', //用于存放反射地面的组
  'group_aram_point' //用于存放aram点的组
] as const; //预设组名称列表

//灯的状态为【开】时的材质
export const lightOnMaterial = new Three.MeshBasicMaterial({
  color: '#FFAA00'
  // transparent: true,
  // opacity: 0.5,
});
//灯的状态为【关】时的材质
export const lightOffMaterial = new Three.MeshBasicMaterial({
  color: '#94A2CF'
  // transparent: true,
  // opacity: 0.5,
});

/**
 * three视图管理器
 */
export class Viewer {
  domW: number; //渲染场景的dom 宽度
  domH: number; //渲染场景的dom 高度
  scene: Three.Scene = new Three.Scene(); //场景
  camera: Three.PerspectiveCamera; //相机
  // captureCamera: Three.PerspectiveCamera; //截图相机
  renderer: Three.WebGLRenderer; //渲染器
  css2Renderer: CSS2DRenderer; //css2渲染器
  sparkRenderer: SparkRenderer; //spark渲染器
  //辅助工具
  raycaster: Three.Raycaster = initRaycaster(); //射线
  orbit: OrbitControls; //轨道控制器
  stats: Stats = initStats(); //性能监视器
  groupManger = new groupMangerC(groupList); //组管理器
  //辅助属性
  autoRender: boolean = true; //是否自动渲染

  constructor(
    public Dom: HTMLElement,
    public css2Dom?: HTMLElement
  ) {
    this.domW = Dom.offsetWidth;
    this.domH = Dom.offsetHeight;
    this.renderer = initRenderer(this.domW, this.domH);
    this.css2Renderer = initcss2Renderer(this.domW, this.domH);
    this.sparkRenderer = new SparkRenderer({
      renderer: this.renderer,
      preBlurAmount: 1,
      blurAmount: 0.0,
      focalAdjustment: 2.0,
      view: { sortRadial: false }
    } as any);
    this.camera = initCamera(this.domW, this.domH);
    this.orbit = initOrbit(this.camera, this.renderer.domElement);
    this.init();
  }
  init() {
    this.Dom.appendChild(this.renderer.domElement);
    this.css2Dom?.appendChild(this.css2Renderer.domElement);
    this.scene.add(this.groupManger.manager);
    // this.camera.add(this.sparkRenderer); //将spark渲染器添加到相机上
    // this.scene.add(this.camera);
    this.scene.add(this.sparkRenderer);
    this.renderer.domElement.addEventListener('dblclick', this.onMousedbClick.bind(this));
  }
  //释放资源
  dispose() {
    this.orbit.dispose(); //释放轨道控制器资源
    this.renderer.dispose(); //释放渲染器资源
    this.renderer.forceContextLoss(); //强制丢失webgl上下文
    this.css2Renderer.domElement.remove(); //移除css2渲染器dom

    this.groupManger.dispose_group(); //释放组内所有物体的几何体和材质资源
    this.groupManger.clear_group(); //清空组管理器内所有组
    this.scene.clear(); //清空场景
  }

  //渲染机制
  render() {
    this.stats.update();
    this.orbit.update();
    this.renderer.render(this.scene, this.camera); // 场景
    this.css2Renderer.render(this.scene, this.camera);
  }

  /**
   * 调整three渲染器尺寸
   * @param w 宽度
   * @param h 高度
   */
  reThreeSize(w: number, h: number) {
    if (!this.Dom || !this.camera || !this.renderer) return;
    [this.domW, this.domH] = [w, h];
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    if (this.css2Renderer) this.css2Renderer.setSize(w, h);
    // this.renderOnce();
  }

  /** 双击事件获取新焦点 */
  onMousedbClick(mouse: MouseEvent) {
    if (mouse.button == 0) {
      const mousePos = new Three.Vector2();
      let threeHits: Intersection<Object3D<Object3DEventMap>>[] = [];
      mousePos.set(mouse.offsetX, mouse.offsetY);
      let filter_func = (item: Three.Intersection<Three.Object3D<Three.Object3DEventMap>>) =>
        (item.object instanceof Three.Mesh || item.object instanceof SplatMesh) && item.object.visible;
      threeHits = this.clickByMouse(mouse, undefined, filter_func);
      let p = threeHits[0]?.point ?? new Three.Vector3();
      if (!threeHits[0]?.object.name.startsWith('LIGHT')) this.smoothTransition({ newTarget: p });
    }
  }

  //相机顺滑过渡到指定位置和目标
  smoothTransition({ newTarget, duration = 1 }: SmoothTransitionParam) {
    const offset = this.camera.position.clone().sub(this.orbit.target);
    const newCameraPos = {
      x: newTarget.x + offset.x,
      y: this.camera.position.y,
      z: newTarget.z + offset.z
    };
    gsap.to(this.orbit.target, {
      x: newTarget.x,
      y: newTarget.y,
      z: newTarget.z,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        this.orbit.update();
      }
    });
    gsap.to(this.camera.position, {
      x: newCameraPos.x,
      y: newCameraPos.y,
      z: newCameraPos.z,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        this.orbit.update();
      }
    });
  }

  /**
   * 根据鼠标位置进行拾取,得到交点数组
   * @param event 鼠标事件
   * @param group 可选的对象组，默认检测场景所有对象
   * @param filterFn 可选的过滤函数，用于筛选交点
   * @returns
   */
  clickByMouse(
    event: MouseEvent,
    group?: Three.Group,
    filterFn?: (item: Three.Intersection<Three.Object3D<Three.Object3DEventMap>>, index: number, array: Three.Intersection<Three.Object3D<Three.Object3DEventMap>>[]) => boolean
  ): Intersection<Object3D<Object3DEventMap>>[] {
    event.preventDefault();
    let [w, h] = [this.domW, this.domH];
    let getBoundingClientRect = this.renderer.domElement.getBoundingClientRect();
    let v2 = new Three.Vector2();
    v2.x = ((event.clientX - getBoundingClientRect.left) / w) * 2 - 1;
    v2.y = -((event.clientY - getBoundingClientRect.top) / h) * 2 + 1;
    this.raycaster.setFromCamera(v2, this.camera);
    let intersects = this.raycaster.intersectObjects(group?.children ?? this.scene.children, true);
    if (typeof filterFn === 'function') return intersects.filter((item) => !item.object.userData.no_dblClick).filter(filterFn);
    return intersects;
  }

  //重置相机视角
  reSetCamera() {
    this.camera.position.copy(default_camera_pos);
    this.orbit.target.copy(new Three.Vector3(0, 0, 0));
    this.orbit.update();
  }

  clearModel(groupName: (typeof groupList)[number]) {
    this.groupManger.dispose_group(groupName);
    this.groupManger.clear_group(groupName);
  }
}
