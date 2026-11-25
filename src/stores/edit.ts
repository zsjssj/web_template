//本项目中几乎所有的编辑页面是以路由跳转进行变换，因此需要一个全局状态来存储当前选中的列表信息，
// 以便在编辑页面中进行展示和修改。这个状态通过Pinia来实现。

function func_editStore() {
  // 【用户管理】编辑选中的用户信息
  let selectedUser = ref();
  function setSelectedUser(info: any) {
    selectedUser.value = info;
  }

  interface Device {
    id: string;
    deviceId: string;
    name: string;
    type: string;
    location: string;
    commissioningDate: string;
    manufacturer: string;
    maintenanceRecord: string;
    status: number;
    traffic: string;
  }
  // 【设备管理】编辑选中的设备
  let selectedDevice = ref<Device>({} as Device);
  function setSelectedDevice(device: Device) {
    selectedDevice.value = device;
  }

  interface MonitoringPoint {
    ID: string;
    monitoringPointId: string;
    fullPath: string;
    name: string;
    parentId: number;
    childrenId: string;
    pointArea: number;
    type: string;
    controllable: boolean;
    alarmThreshold: number;
    associatedDevices: string;
    monitorObjectId: string;
    energyCategoryId: string;
    isControllable: boolean;
  }
  // 【监测点位管理】编辑选中的监测点位
  let selectedMonitoringPoint = ref<MonitoringPoint>({} as MonitoringPoint);
  function setSelectedMonitoringPoint(point: MonitoringPoint) {
    selectedMonitoringPoint.value = point;
  }
  function clearSelectedMonitoringPoint() {
    selectedMonitoringPoint.value = {} as MonitoringPoint;
  }

  // 【场景执行】编辑选中的场景任务
  let selectedSceneTask = ref<any>(null);
  function setSelectedSceneTask(task: any) {
    selectedSceneTask.value = task;
  }
  function clearSelectedSceneTask() {
    selectedSceneTask.value = null;
  }

  // 【点位管理】编辑选中的点位
  let selectedPoint = ref<any>(null);
  function setSelectedPoint(point: any) {
    selectedPoint.value = point;
  }
  function clearSelectedPoint() {
    selectedPoint.value = null;
  }

  //首页3d区域跳转至数字孪生页面，加载对饮模型
  const exhibitionHallName = ref('');
  function setExhibitionHallName(val?: string) {
    exhibitionHallName.value = val ?? '';
  }

  return {
    selectedUser,
    setSelectedUser,
    selectedDevice,
    setSelectedDevice,
    selectedMonitoringPoint,
    setSelectedMonitoringPoint,
    clearSelectedMonitoringPoint,
    selectedSceneTask,
    setSelectedSceneTask,
    clearSelectedSceneTask,
    selectedPoint,
    setSelectedPoint,
    clearSelectedPoint,
    exhibitionHallName,
    setExhibitionHallName
  };
}

export const useStoreEdit = defineStore('edit', func_editStore, {
  persist: [
    {
      pick: ['selectedUser', 'selectedDevice'],
      storage: sessionStorage
    },
    {
      pick: ['exhibitionHallName'],
      storage: localStorage
    }
  ]
});
