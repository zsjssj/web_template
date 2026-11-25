import { req_getActivitySubType } from '@/api/modules/constant';

export interface ActivitySubType {
  code: string;
  name: string;
  description: string;
  activityType: string;
}

function func_counterStore() {
  const sensorTypes = ref<Record<string, any>>(); //传感器类型
  /**获取传感器类型 */
  function setSensorTypes(types?: Record<string, any>) {
    sensorTypes.value = types;
  }

  const spaceAssetTypes = ref<Record<string, any>>(); //空间资产类型
  /**设置空间资产类型 */
  function setSpaceAssetTypes(types?: Record<string, any>) {
    spaceAssetTypes.value = types;
  }

  const energyPowerTypes = ref<Record<string, any>>(); //电力资产类型
  /**设置电力资产类型 */
  function setEnergyPowerTypes(types?: Record<string, any>) {
    energyPowerTypes.value = types;
  }

  const alarmLevel = ref<Record<string, any>>(); //告警级别
  /**设置告警级别 */
  function setAlarmLevel(types?: Record<string, any>) {
    alarmLevel.value = types;
  }

  const fileTypes = ref<Record<string, any>>(); //文件类型
  /**设置文件类型 */
  function setFileTypes(types?: Record<string, any>) {
    fileTypes.value = types;
  }

  const dataTypeField = ref<Record<string, any>>(); //数据类型字段
  /**设置数据类型字段 */
  function setDataTypeField(types?: Record<string, any>) {
    dataTypeField.value = types;
  }

  const alarmType = ref<Record<string, any>>(); //告警类型
  /**设置告警类型 */
  function setAlarmType(types?: Record<string, any>) {
    alarmType.value = types;
  }

  const activityType = ref<Record<string, any>>(); //活动类型
  /**设置活动类型 */
  function setActivityType(types?: Record<string, any>) {
    activityType.value = types;
  }
  /**获取活动类型 */
  function getActivityType() {
    return activityType.value;
  }

  const activitySubTypes = ref<ActivitySubType[]>([]);
  async function fetchActivitySubTypes() {
    if (activitySubTypes.value.length) return activitySubTypes.value;
    const res = await req_getActivitySubType();
    activitySubTypes.value = Array.isArray(res.data) ? res.data : [];
    return activitySubTypes.value;
  }

  //告警推送方式
  const aramNotify = ref<Record<string, any> | null>();
  function setAramNotify(val: Record<string, any> | null) {
    aramNotify.value = val;
  }

  const energyCategory = ref<Record<string, any>[] | null>();
  function setEnergyCategory(val: Record<string, any>[] | null) {
    energyCategory.value = val;
  }

  const monitorObjectList = ref<Record<string, any>[] | null>();
  function setMonitorObjectList(val: Record<string, any>[] | null) {
    monitorObjectList.value = val;
  }

  const suggestionTypes = ref<string[] | null>();
  function setSuggestionTypes(val: string[] | null) {
    suggestionTypes.value = val;
  }

  return {
    sensorTypes,
    setSensorTypes,
    spaceAssetTypes,
    setSpaceAssetTypes,
    energyPowerTypes,
    setEnergyPowerTypes,
    alarmLevel,
    setAlarmLevel,
    fileTypes,
    setFileTypes,
    dataTypeField,
    setDataTypeField,
    alarmType,
    setAlarmType,
    activityType,
    setActivityType,
    getActivityType,
    activitySubTypes,
    fetchActivitySubTypes,
    aramNotify,
    setAramNotify,
    energyCategory,
    setEnergyCategory,
    monitorObjectList,
    setMonitorObjectList,
    suggestionTypes,
    setSuggestionTypes
  };
}

export const useStoreConstant = defineStore('constant', func_counterStore, {
  persist: {
    pick: [
      'sensorTypes',
      'spaceAssetTypes',
      'energyPowerTypes',
      'alarmLevel',
      'fileTypes',
      'dataTypeField',
      'alarmType',
      'activityType',
      'activitySubTypes',
      'aramNotify',
      'energyCategory'
    ], //需要持久化的数据
    storage: sessionStorage
  }
});
