// import { req_getTreeData } from '@/api/modules/user';
import {
  // req_getLedgerType,
  req_getPowerType,
  req_getSensorType,
  req_getAlarmLevel,
  req_getFileType,
  req_getDataTypeField,
  req_getAlarmType,
  req_getLedgerNodeDictionary,
  req_getActivityType,
  req_getAramNotify,
  req_getSuggestionTypes
} from '@/api/modules/constant';
// import { ElMessage } from 'element-plus'

// import { getEnergyCategoryList, getMonitorObjectList } from '@/api/modules/position';
// import type { getMonitorObjectListRes } from '@/api/modules/position';

const defaultOption = { immediate: true }; //默认值为true,即使用hooks时候自动获取常量数据;
type DefaultOption = typeof defaultOption;
type UseHookOption = Partial<DefaultOption>; //定义hooks的一些配置,如immediate是否立即执行

export type type_companyList = {
  Node?: any;
  companyKey: string;
  children: any[];
  fieldMap?: any;
  labels: string[];
  masterLabel?: string;
  name: string;
  id: string;
  region: any;
};
/**
 * 获取单位信息
 * @return companyList:单位信息列表,getCompanyList:获取单位信息的函数
 * */
// export const useGetCompanyList = (option: UseHookOption = defaultOption) => {
//   const storeUser = useStoreUser();
//   const companyList = ref<type_companyList[]>();
//   async function getCompanyList() {
//     try {
//       const res = await req_getTreeData();
//       storeUser.setAdministration(res.data);
//       companyList.value = storeUser.administration as type_companyList[];
//     } catch {}
//   }
//   let immediate = option.immediate ?? defaultOption.immediate;
//   if (!storeUser.administration && immediate) getCompanyList();
//   else companyList.value = storeUser.administration as type_companyList[];
//   return { companyList, getCompanyList };
// };

/**
 * 获取台账类型常量信息
 * @return ledgerType:台账类型信息列表,getLedgerType:获取台账类型信息的函数
 * */
export const useGetLedgerType = (option: UseHookOption = defaultOption) => {
  const store = useStoreConstant();
  const ledgerType = ref<any>();
  async function getLedgerType() {
    try {
      const res = await req_getLedgerNodeDictionary();
      store.setSpaceAssetTypes(res.data);
      ledgerType.value = store.spaceAssetTypes;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.spaceAssetTypes && immediate) getLedgerType();
  else ledgerType.value = store.spaceAssetTypes;
  return { ledgerType, getLedgerType };
};

/**
 * 获取电力类型常量信息
 * @return energyPowerType:电力类型信息列表,getEnergyPowerType:获取电力类型信息的函数
 * */
export const useGetEnergyPowerType = (option: UseHookOption = defaultOption) => {
  const store = useStoreConstant();
  const energyPowerType = ref<any>();
  async function getEnergyPowerType() {
    try {
      const res = await req_getPowerType();
      store.setEnergyPowerTypes(res.data);
      energyPowerType.value = store.energyPowerTypes;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.energyPowerTypes && immediate) getEnergyPowerType();
  else energyPowerType.value = store.energyPowerTypes;
  return { energyPowerType, getEnergyPowerType };
};

/**
 * 获取传感器类型常量信息
 * @return sensorType:传感器类型信息列表,getSensorType:获取传感器类型信息的函数
 * */
export const useGetSensorType = (option: UseHookOption = defaultOption) => {
  const store = useStoreConstant();
  const sensorType = ref<any>();
  async function getSensorType() {
    try {
      const res = await req_getSensorType();
      let obj: Record<any, any> = {};
      for (let i = 0; i < res.data.length; i++) {
        const ele = res.data[i] as any;
        obj[ele.sensorType] = { brandSeries: ele.brandSeries, name: ele.name };
      }
      store.setSensorTypes(obj);
      sensorType.value = store.sensorTypes;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.sensorTypes && immediate) getSensorType();
  else sensorType.value = store.sensorTypes;
  return { sensorType, getSensorType };
};

/**
 * 获取告警级别常量信息
 * @return alarmLevel:告警级别信息列表,getAlarmLevel:获取告警级别信息的函数
 * */
export const useGetAlarmLevel = (option: UseHookOption = defaultOption) => {
  const alarmLevel = ref<any>();
  const store = useStoreConstant();
  async function getAlarmLevel() {
    try {
      const res = await req_getAlarmLevel();
      store.setAlarmLevel(res.data);
      alarmLevel.value = store.alarmLevel;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.alarmLevel && immediate) getAlarmLevel();
  else alarmLevel.value = store.alarmLevel;
  return { alarmLevel, getAlarmLevel };
};

/**
 * 获取文件类型常量信息
 * @return fileType:文件类型信息列表,getFileType:获取文件类型信息的函数
 * */
export const useGetFileType = (option: UseHookOption = defaultOption) => {
  const fileType = ref<any>();
  const store = useStoreConstant();

  async function getFileType() {
    try {
      const res = await req_getFileType();
      store.setFileTypes(res.data);
      fileType.value = store.fileTypes;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.fileTypes && immediate) getFileType();
  else fileType.value = store.fileTypes;
  return { fileType, getFileType };
};

/**
 * 获取数据类型字段常量信息
 * @return dataTypeField:数据类型字段信息列表,getDataTypeField:获取数据类型字段信息的函数
 * */
export const useGetDataTypeField = (option: UseHookOption = defaultOption) => {
  const dataTypeField = ref<any>();
  const store = useStoreConstant();
  async function getDataTypeField() {
    try {
      const res = await req_getDataTypeField();
      store.setDataTypeField(res.data);
      dataTypeField.value = store.dataTypeField;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.dataTypeField && immediate) getDataTypeField();
  else dataTypeField.value = store.dataTypeField;
  return { dataTypeField, getDataTypeField };
};

/**
 * 获取告警类型常量信息
 * @return alarmType:告警类型信息列表,getAlarmType:获取告警类型信息的函数
 * */
export const useGetAlarmType = (option: UseHookOption = defaultOption) => {
  const alarmType = ref<any>();
  const store = useStoreConstant();
  async function getAlarmType() {
    try {
      const res = await req_getAlarmType();
      store.setAlarmType(res.data);
      alarmType.value = store.alarmType;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.alarmType && immediate) getAlarmType();
  else alarmType.value = store.alarmType;
  return { alarmType, getAlarmType };
};
/**
 * 获取活动类型常量信息
 * @return activityType:活动类型信息列表,ActivityType:获取活动类型信息的函数
 * */
export const useGetActivityType = (option: UseHookOption = defaultOption) => {
  const activityType = ref<any>();
  const store = useStoreConstant();
  async function getActivityType() {
    try {
      const res = await req_getActivityType();
      store.setActivityType(res.data);
      activityType.value = store.activityType;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.activityType && immediate) getActivityType();
  else activityType.value = store.activityType;
  return { activityType, getActivityType };
};

/**
 * 获取告警通知方式常量信息
 * @return aramNotify:告警通知方式常量信息,getAramNotify:获取告警通知方式常量信息的函数
 * */
export const useGetAramNotify = (option: UseHookOption = defaultOption) => {
  const aramNotify = ref<any>();
  const store = useStoreConstant();
  async function getAramNotify() {
    try {
      const res = await req_getAramNotify();
      store.setAramNotify(res.data);
      aramNotify.value = store.activityType;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.aramNotify && immediate) getAramNotify();
  else aramNotify.value = store.aramNotify;
  return { aramNotify, getAramNotify };
};

//getEnergyCategoryList

/**
 * 获取常量信息能耗类型
 * @return energyCategory:能耗类型常量信息,getEnergyCategory:获取能耗类型常量信息的函数
 * */
// export const useGetEnergyCategory = (option: UseHookOption = defaultOption) => {
//   const energyCategory = ref<any>();
//   const store = useStoreConstant();
//   async function getEnergyCategory() {
//     try {
//       const res = await getEnergyCategoryList();
//       store.setEnergyCategory(res.data);
//       energyCategory.value = store.energyCategory;
//     } catch {}
//   }
//   let immediate = option.immediate ?? defaultOption.immediate;
//   if (!store.energyCategory && immediate) getEnergyCategory();
//   else energyCategory.value = store.energyCategory;
//   return { energyCategory, getEnergyCategory };
// };

/**
 * 获取监测点位类型
 * @return energyCategory:监测点位类型常量信息,getEnergyCategory:获取监测点位常量信息的函数
 */
// export const useGetMonitorObjectList = (option: UseHookOption = defaultOption) => {
//   const monitorObjectList = ref<getMonitorObjectListRes['list'] | null>();
//   const store = useStoreConstant();
//   async function getMonitorObject() {
//     try {
//       let req = { name: '', page: 1, pageSize: 999 };
//       const res = await getMonitorObjectList(req);
//       let len = Boolean(res.data?.list?.length);
//       let val = len ? res.data.list : null;
//       store.setMonitorObjectList(val);
//       monitorObjectList.value = store.monitorObjectList as getMonitorObjectListRes['list'] | null;
//     } catch {}
//   }
//   let immediate = option.immediate ?? defaultOption.immediate;
//   if (!store.monitorObjectList && immediate) getMonitorObject();
//   else monitorObjectList.value = store.monitorObjectList as getMonitorObjectListRes['list'] | null;
//   return { monitorObjectList, getMonitorObject };
// };

//获取优化建议类型
export const useGetSuggestionTypes = (option: UseHookOption = defaultOption) => {
  const suggestionTypes = ref<any>();
  const store = useStoreConstant();
  async function getSuggestionTypes() {
    try {
      const res = await req_getSuggestionTypes();
      store.setSuggestionTypes(res.data);
      suggestionTypes.value = store.suggestionTypes;
    } catch {}
  }
  let immediate = option.immediate ?? defaultOption.immediate;
  if (!store.suggestionTypes && immediate) getSuggestionTypes();
  else suggestionTypes.value = store.suggestionTypes;
  return { suggestionTypes, getSuggestionTypes };
};
