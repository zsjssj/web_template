import * as Three from "three";
import { LightProbeHelper } from "three/addons/helpers/LightProbeHelper.js";

//灯光管理的类
export class LightManager {
  spotlightcolor: number | string;
  intensity: number;
  distance: number;
  angle: number;
  penumbra: number;
  decay: number;
  constructor({
    spotlightcolor = 0xfdfced,
    intensity = 25,
    distance = 0,
    angle = Math.PI / 2,
    penumbra = 0.8,
    decay = 1,
  }) {
    this.spotlightcolor = spotlightcolor;
    this.intensity = intensity;
    this.distance = distance;
    this.angle = angle;
    this.penumbra = penumbra;
    this.decay = decay;
  }
  addAmbientlight({ color = 0x404040, intensity }: { color: number | string; intensity: number }) {
    const ambientLight = new Three.AmbientLight(
      color || this.spotlightcolor,
      intensity || this.intensity,
    );
    ambientLight.userData.no_dblClick = true;
    return ambientLight;
  }
  addSpotLight({
    name,
    position = [0, 0, 0],
    color,
    intensity,
  }: {
    name: string;
    position: [number, number, number];
    color?: number | string;
    intensity?: number;
  }) {
    const Instance = new Three.SpotLight(
      color || this.spotlightcolor,
      intensity || this.intensity,
      this.distance,
      this.angle,
      this.penumbra,
      this.decay,
    );
    Instance.position.set(position[0], position[1], position[2]);
    Instance.name = name;
    Instance.castShadow = true;
    Instance.shadow.mapSize.width = 1024;
    Instance.shadow.mapSize.height = 1024;
    Instance.shadow.camera.near = 0.1;
    Instance.shadow.camera.far = 2000;
    Instance.shadow.radius = 1;
    Instance.target.position.set(Instance.position.x, 0, Instance.position.z);
    Instance.userData.no_dblClick = true;
    return Instance;
  }
  addLinelight(color = 0x404040, intensity = 0) {
    const directionalLight = new Three.DirectionalLight(color, intensity || this.intensity);
    directionalLight.position.set(10, 10, 10);
    directionalLight.userData.no_dblClick = true;
    return directionalLight;
  }
  addLightProbeHelper(lightProbe: Three.LightProbe) {
    let lightProbeHelper = new LightProbeHelper(lightProbe);
    lightProbeHelper.userData.no_dblClick = true;
    return lightProbeHelper;
  }
  addSpotLightHelper(spotLight: Three.SpotLight) {
    let spotLightHelper = new Three.SpotLightHelper(spotLight);
    spotLightHelper.userData.no_dblClick = true;
    return spotLightHelper;
  }
}
