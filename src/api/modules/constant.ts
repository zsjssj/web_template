//获取常量的接口
import ApiHttp from '../request';

/**获取告警类型常量 */
export function req_getAlarmLevel() {
  return ApiHttp.get<any[]>(`/constant/resources/alarm-level`, {});
}
/**获取文件类型常量 */
export function req_getFileType() {
  return ApiHttp.get<Array<{ label: string; id: number }>>(`/constant/resources/file-type`, {});
}
/**获取空间类型常量 */
export function req_getLedgerType() {
  return ApiHttp.get<any[]>(`/constant/resources/space-asset-label`, {});
}
/**获取电力类型常量 */
export function req_getPowerType() {
  return ApiHttp.get<any[]>(`/constant/resources/energy-power-label`, {});
}
/**获取传感器类型常量 */
type brandSeriesItem = { sensorExclusiveType: number; name: string; brand: string; series: string; sensorCommunicationMode: number };
type getSensorTypeReturn = { sensorType: number; name: string; brandSeries: brandSeriesItem[] };
export function req_getSensorType() {
  return ApiHttp.get<getSensorTypeReturn[]>(`/constant/resources/sensor-type`, {});
}
/**获取台账字典项常量 */
export function req_getLedgerNodeDictionary() {
  return ApiHttp.get<Record<string, any>>(`/constant/resources/ledger-node-dictionary`, {});
}
/**获取各类传感器可设置的阈值的字段 */
export function req_getDataTypeField() {
  return ApiHttp.get<Record<string, any>>(`/constant/resources/data-type-field`, {});
}
/**获取告警类型 */
export function req_getAlarmType() {
  return ApiHttp.get<any[]>(`/constant/resources/alarm-type`, {});
}
/**获取活动类型常量 */
export function req_getActivityType() {
  return ApiHttp.get<any[]>(`/constant/resources/activity-type`, {});
}
/**获取策略触发字段常量 */
export function req_getStrategyTriggerField() {
  return ApiHttp.get<any[]>(`/constant/resources/strategy-trigger-field`, {});
}
/**
 * 导出Excel
 *
 * @description 支持三种类型的数据导出：
 * 1. monitor_activity_detail - 活动详情数据
 * 2. monitor_energy_meter_realtime - 电表实时数据
 * 3. monitor_energy_meter_history - 电表历史数据
 *
 * @example
 * // 1. 活动详情数据导出
 * {
 *   "downloadType": "monitor_activity_detail",
 *   "payload": {
 *     "activityId": 7, // 活动id, 必填
 *     "startTime": "2023-04-01 00:00:00", // 开始时间, 选填
 *     "endTime": "2026-04-14 00:00:00",   // 结束时间, 选填
 *     "meterName": "",                    // 电表名称, 模糊搜索, 选填
 *     "meterCode": "",                    // 电表编号, 模糊搜索, 选填
 *     "area": "1"                         // 区域, 选填
 *   }
 * }
 *
 * @example
 * // 2. 电表实时数据导出
 * {
 *   "downloadType": "monitor_energy_meter_realtime",
 *   "payload": {
 *     "ledgerNodeIds": [499],   // 台账ID列表, 必填
 *     "dataType": 21,           // 小类ID, 必填 (21=红外读表器, 20=Uptracker)
 *     "meterName": "",          // 电表名称, 模糊搜索, 选填
 *     "meterCode": "",          // 电表编号, 模糊搜索, 选填
 *     "sort": "realTimePower desc" // 排序, 选填: current / voltage / temperature / realTimePower / todayEnergy / monthEnergy / monthMaxDemand / yearEnergy + desc/asc
 *   }
 * }
 *
 * @example
 * // 3. 电表历史数据导出
 * {
 *   "downloadType": "monitor_energy_meter_history",
 *   "payload": {
 *     "ledgerNodeIds": [335],   // 台账ID列表, 必填
 *     "startTime": "2026-06-01", // 开始时间, 必填, 格式: 2006-01-02
 *     "endTime": "2026-06-08",   // 结束时间, 必填, 格式: 2006-01-02
 *     "meterName": "",           // 电表名称, 模糊搜索, 选填
 *     "meterCode": ""            // 电表编号, 模糊搜索, 选填
 *   }
 * }
 *
 * @example
 * // 4. 传感器数据导出
 * /传感器
 * {
 * "downloadType": "sensor_page",
 * "payload": {
 *   "name": ""
 *   "sensorExclusiveType": 20
 *    "sensorType": 0,
 *    "ledgerNodeId": 0,
 *   "bindStatus": false
 *  }
}
 */
export function req_downloadExcel(params: { downloadType: string; payload: Record<string, any> }) {
  return ApiHttp.request<Blob>({ method: 'POST', url: `/download/excel`, responseType: 'blob', data: params });
}

export function req_downloadTemplate(template: string) {
  return ApiHttp.request<Api.Res<Blob>>({ method: 'GET', url: `/excel/resources/load/${template}`, responseType: 'blob' });
}

//告警可推送的方式常量
export function req_getAramNotify() {
  return ApiHttp.get<any>('constant/resources/notify-channel', {});
}

//相机事件类型
export function req_getHikEventType() {
  return ApiHttp.get<Record<string, string>>('/constant/resources/hik-event-type', {});
}

//
type ResGetActivitySubType = { code: string; name: string; description: string; activityType: string };
export function req_getActivitySubType() {
  return ApiHttp.get<ResGetActivitySubType[]>('/constant/resources/activity-sub-type', {});
}

export function req_getDisposalMethods() {
  return ApiHttp.get<string[]>('/constant/resources/disposal-methods', {});
}

//获取优化建议类型常量
export function req_getSuggestionTypes() {
  return ApiHttp.get<string[]>('/constant/resources/energy-saving-type', {});
}
