import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";

/** 批量创建管理组 */
function createGroups(names: readonly string[]) {
  return names.map((name) => {
    let group = new THREE.Group();
    group.name = name;
    return group;
  });
}

/** 一个three组管理器，用于管理多个组及其成员 */
class GroupManager<T extends readonly string[]> {
  manager: THREE.Group = new THREE.Group(); //组管理器【本质也是一个组，方便在场景中管理多个组】
  constructor(public groupList: T) {
    let groups = createGroups(groupList);
    this.manager.add(...groups);
  }

  /**
   *  获取指定名称的组
   * @param name 组名称
   **/
  get_group(name: T[number]): THREE.Group {
    const group = this.manager.children.find((group) => group.name === name);
    if (!group) throw new Error(`Group ${name} not found`);
    return group as THREE.Group;
  }

  /**
   * 从组管理器中移除指定名称的组
   * @param name 组名称
   * @returns
   */
  remove_group(name: T[number]): THREE.Object3D | undefined {
    const group = this.get_group(name);
    this.manager.remove(group);
    return group;
  }

  /**
   * 更新组的属性
   * @param name 组名称,传undefined表示更新所有组
   * @param key 属性名称
   * @param value 属性值
   */
  update_group(name: undefined, key: string, value: any): void; //更新所有组
  update_group(name: T[number], key: string, value: any): void; //更新指定组
  update_group(name: Array<T[number]>, key: string, value: any): void; //更新指定组
  update_group(name: T[number] | Array<T[number]> | undefined, key: string, value: any) {
    if (Array.isArray(name)) {
      for (let i = 0; i < name.length; i++) {
        this.update_group(<T[number]>name[i], key, value);
      }
      return;
    } else if (name === undefined) {
      this.manager.children.forEach((group) => {
        (group as any)[key] = value;
        group.updateMatrixWorld(true);
      });
      return;
    }
    const group = this.get_group(name); //确保组存在
    (<any>group)[key] = value;
  }

  /**
   * 向指定名称的组添加对象
   * @param name 组名称
   * @param object 要添加的对象扩展列表
   * @returns
   */
  add_to_group(name: T[number], ...object: THREE.Object3D[]) {
    const group = this.get_group(name);
    group.add(...object);
  }

  /**
   * 从指定名称的组移除对象
   * @param groupName 组名称
   * @param target 要移除的对象，可以是对象本身、名称或ID
   * @param type 移除方式：'object3D'表示通过对象移除，'name'表示通过名称移除，'id'表示通过ID移除
   */
  remove_from_group(
    groupName: T[number],
    target: THREE.Object3D,
    type: "object3D",
  ): THREE.Object3D | undefined; //通过对象移除
  remove_from_group(groupName: T[number], target: string, type: "name"): THREE.Object3D | undefined; //通过名称移除
  remove_from_group(groupName: T[number], target: number, type: "id"): THREE.Object3D | undefined; //通过ID移除
  remove_from_group(
    groupName: T[number],
    target: THREE.Object3D | string | number,
    type: "object3D" | "name" | "id",
  ): THREE.Object3D | undefined {
    const group = this.get_group(groupName);
    if (typeof target === "string" && type === "name") {
      const child = group.getObjectByName(target);
      if (child) group.remove(child);
      return child;
    } else if (typeof target === "number" && type === "id") {
      const child = group.getObjectById(target);
      if (child) group.remove(child);
      return child;
    } else if (target instanceof THREE.Object3D && type === "object3D") {
      group.remove(target);
      return target;
    }
    return undefined;
  }

  /**
   * 清空指定的组,但不销毁组内对象的geometry和material【gpu资源不会释放】
   * @param name 组名称或组名称数组，不传值表示清空所有组
   */
  clear_group(name: T[number]): void; //清空单个组
  clear_group(name: Array<T[number]>): void; //清空多个组
  clear_group(): void; //清空所有组
  clear_group(name?: T[number] | Array<T[number]>) {
    if (Array.isArray(name)) {
      name.forEach((n) => this.clear_group(n));
      return;
    } else if (typeof name === "undefined") {
      this.manager.children.forEach((group) => group.clear());
      return;
    }
    const group = this.get_group(name);
    group.clear();
  }

  /**
   * 销毁组管理器下指定组内的所有对象的geometry和material【释放GPU资源】
   * @param name 组名称或组名称数组，不传值表示销毁所有组内对象的geometry和material
   */
  dispose_group(name: T[number]): void; //销毁单个组
  dispose_group(name: Array<T[number]>): void; //销毁多个组
  dispose_group(): void; //销毁所有组
  dispose_group(name?: T[number] | Array<T[number]>) {
    if (Array.isArray(name)) {
      name.forEach((n) => this.dispose_group(n));
      return;
    } else if (typeof name === "undefined") {
      this.manager.children.forEach((group) => {
        group.traverse(disposeObject);
      });
      return;
    }
    const group = this.get_group(name);
    group.traverse(disposeObject);
  }

  /**
   * 销毁组管理器,包括组内对象的geometry和material【释放GPU资源】
   */
  dispose() {
    this.dispose_group(); //先释放资源
    this.clear_group(); //清空所有组
    this.manager.children.length = 0; //移除所有组的引用,后续重新添加组
    this.manager.clear();
  }
}

//资源释放操作
function disposeObject(object: THREE.Object3D<THREE.Object3DEventMap>) {
  if (object instanceof THREE.Mesh) {
    object.geometry?.dispose();
    if (Array.isArray(object.material)) object.material.forEach((mat) => mat.dispose());
    else object.material?.dispose();
  } else if (object instanceof THREE.Sprite) {
    object.geometry?.dispose();
    if (Array.isArray(object.material)) object.material.forEach((mat) => mat.dispose());
    else object.material?.dispose();
  } else if (object instanceof SplatMesh) {
    object.packedSplats.dispose();
    object.dispose();
  }
}

export default GroupManager;
