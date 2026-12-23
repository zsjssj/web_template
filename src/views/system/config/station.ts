import type { TableFormConfig } from '@/components/common/config';

interface SnCodeItem {
  snCode?: string;
  snName?: string;
}

interface TransformerItem {
  transName?: string;
  usage?: string;
  transCapacity?: string | number;
}

/** 电站列表行 / 新增编辑表单的数据结构 */
export interface StationRow {
  id?: string;
  stationName?: string;
  deptIdList?: string[];
  gridTime?: string;
  startTime?: string;
  stopTime?: string;
  gridLevel?: string | number;
  stationType?: string | number;
  stationStage?: string | number;
  address?: string;
  longitude?: string | number;
  latitude?: string | number;
  cabinNum?: string | number;
  ratedPower?: string | number;
  installCapacity?: string | number;
  contactName?: string;
  contactMobile?: string;
  statisticFlag?: string | number;
  topoType?: string | number;
  snCodeList?: SnCodeItem[];
  voltageLevel?: string | number;
  pvCapacity?: string | number;
  pvRatedPower?: string | number;
  customerType?: string | number;
  regionDivide?: string | number;
  electricType?: string | number;
  gridPrice?: string | number;
  isMechanismPrice?: number;
  isGrid?: number;
  transCapacity?: string | number;
  transNum?: string | number;
  transList?: TransformerItem[];
  shipmentNo?: string;
  planVersion?: string;
  cardNo?: string;
  packageType?: string;
  inverterNum?: string | number;
  stationLogo?: string;
  operation?: string;
}

/**
 * 电站页面字段配置：
 * 字段只声明一次，table / search / form 共享顶层配置，各视图只写差异。
 * comTable、comForm、getParams、createValidator 均读取这一份配置。
 */
export const tableConfig: TableFormConfig<StationRow> = [
  {
    label: '电站名称',
    prop: 'stationName',
    order: 1,
    table: { align: 'left' },
    search: true,
    form: { required: true }
  },
  {
    label: '所属组织',
    prop: 'deptIdList',
    type: 'select',
    default: [],
    order: 2,
    form: { slot: true, required: true }
  },
  {
    label: '并网时间',
    prop: 'gridTime',
    type: 'dateTime',
    order: 3,
    table: { width: 180 },
    search: { type: 'dateRange', order: 2 },
    form: { required: true }
  },
  { label: '开始时间', prop: 'startTime', search: { hidden: true } },
  { label: '结束时间', prop: 'stopTime', search: { hidden: true } },
  {
    label: '并网等级',
    prop: 'gridLevel',
    type: 'select',
    options: 'grid_level',
    order: 4,
    form: { required: true }
  },
  {
    label: '电站类型',
    prop: 'stationType',
    type: 'select',
    options: 'station_type',
    order: 4,
    table: { width: 100, slot: true },
    form: { hidden: true }
  },
  {
    label: '状态',
    prop: 'stationStage',
    type: 'radio',
    options: 'station_stage',
    order: 5,
    table: { width: 100, slot: true },
    form: { required: true }
  },
  {
    label: '地址',
    prop: 'address',
    placeholder: '请选择地址',
    disabled: true,
    icon: 'icon-weizhi',
    order: 7,
    table: { align: 'left' },
    form: { required: true }
  },
  { label: '经度', prop: 'longitude', disabled: true, order: 8, form: true },
  { label: '纬度', prop: 'latitude', disabled: true, order: 9, form: true },
  { label: '舱体数量', prop: 'cabinNum', order: 10, form: true },
  {
    label: '额定功率',
    prop: 'ratedPower',
    unit: 'kW',
    order: 11,
    table: { width: 100 },
    form: { required: true }
  },
  {
    label: '装机容量',
    prop: 'installCapacity',
    unit: 'kWh',
    order: 13,
    table: { width: 100 },
    form: { required: true }
  },
  { label: '联系人', prop: 'contactName', order: 14, form: true },
  { label: '联系电话', prop: 'contactMobile', order: 15, form: true },
  {
    label: '日常运维统计',
    prop: 'statisticFlag',
    type: 'radio',
    options: 'statistic_flag',
    order: 6,
    form: { required: true }
  },
  {
    label: '电站拓扑类型',
    prop: 'topoType',
    type: 'select',
    options: 'station_topo',
    order: 16,
    form: { required: true }
  },
  {
    label: 'SN编码',
    prop: 'snCodeList',
    default: [],
    order: 17,
    form: {
      slot: true,
      span: 24,
      required: true,
      validate: {
        validator: (_rule, value, callback) => {
          const rows = Array.isArray(value) ? (value as SnCodeItem[]) : [];
          if (!rows.length || rows.some((row) => !row.snCode || !row.snName)) {
            return callback(new Error('请至少填写一组完整的SN编码（SN码 + 所在位置）'));
          }
          callback();
        }
      }
    }
  },
  {
    label: '电压等级',
    prop: 'voltageLevel',
    type: 'select',
    options: 'voltage_level',
    order: 18,
    form: { required: true }
  },
  {
    label: '光伏容量',
    prop: 'pvCapacity',
    unit: 'kWp',
    order: 19,
    table: { width: 100 },
    form: { required: true }
  },
  {
    label: '光伏额定功率',
    prop: 'pvRatedPower',
    unit: 'kW',
    order: 20,
    form: { required: true }
  },
  {
    label: '用电客户',
    prop: 'customerType',
    type: 'select',
    options: 'customer_type',
    order: 21,
    form: true
  },
  {
    label: '省市区域',
    prop: 'regionDivide',
    type: 'select',
    options: 'region_location',
    order: 22,
    form: { required: true }
  },
  {
    label: '用电部制',
    prop: 'electricType',
    type: 'select',
    options: 'electric_type',
    order: 23,
    form: { required: true }
  },
  {
    label: '上网电价',
    prop: 'gridPrice',
    unit: '元/kWh',
    order: 24,
    form: { required: true }
  },
  {
    label: '是否采用机制电价',
    prop: 'isMechanismPrice',
    type: 'switch',
    default: 0,
    order: 32,
    form: true
  },
  { label: '是否上网', prop: 'isGrid', type: 'switch', default: 0, order: 33, form: true },
  {
    label: '变压器容量',
    prop: 'transCapacity',
    unit: 'kVA',
    order: 29,
    form: { required: true }
  },
  {
    label: '变压器数量',
    prop: 'transNum',
    type: 'inputNumber',
    order: 30,
    form: { slot: true, required: true }
  },
  {
    label: '',
    prop: 'transList',
    default: [],
    order: 31,
    form: {
      slot: true,
      span: 24,
      validate: {
        validator: (_rule, value, callback) => {
          const rows = Array.isArray(value) ? (value as TransformerItem[]) : [];
          const incomplete = rows.some((row) => !row.transName || !row.usage || !row.transCapacity);
          if (incomplete) return callback(new Error('请完善变压器信息（名称、用途、容量）'));
          callback();
        }
      }
    }
  },
  { label: '发货批次号', prop: 'shipmentNo', order: 25, form: true },
  { label: '方案版本号', prop: 'planVersion', order: 26, form: true },
  { label: '卡号', prop: 'cardNo', order: 27, form: true },
  { label: '套餐', prop: 'packageType', order: 28, form: true },
  {
    label: '逆变器数量',
    prop: 'inverterNum',
    type: 'inputNumber',
    order: 12,
    table: { width: 100 },
    form: { required: true }
  },
  { label: '电站logo', prop: 'stationLogo', type: 'upload', order: 34, form: true },
  { label: '操作', prop: 'operation', table: { width: 200, fixed: 'right', slot: true } }
];

const stationConfigFields = [
  ['电站数据', 'stationData', 'station_data'],
  ['充放电数据', 'chargingData', 'charging_data'],
  ['站点拓扑', 'stationTopo', 'station_topo'],
  ['实时告警', 'liveAlarm', 'live_alarm'],
  ['环控数据', 'ecData', 'ec_data'],
  ['运行曲线', 'operateCurve', 'operate_curve']
] as const;

export const stationConfig: TableFormConfig = stationConfigFields.map(([label, prop, options], index) => ({
  label,
  prop,
  type: 'select',
  options,
  order: index + 1,
  table: true,
  search: true,
  form: { required: true }
}));