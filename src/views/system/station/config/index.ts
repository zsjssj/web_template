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

export const isGridType = {
  on: 0,
  off: 1
} as const;

export const tableConfig: TableFormConfig = [
  {
    label: '电站名称',
    prop: 'stationName',
    table: { align: 'left' },
    search: { type: 'input', order: 1, placeholder: '请输入电站名称' },
    form: { type: 'input', order: 1, placeholder: '请输入电站名称', validate: { required: true } }
  },
  {
    label: '所属组织',
    prop: 'deptIdList',
    form: { type: 'select', order: 2, slot: true, placeholder: '请选择所属组织', validate: { required: true } }
  },
  {
    label: '并网时间',
    prop: 'gridTime',
    table: { width: 180 },
    search: { type: 'dateRange', order: 2, placeholder: '请选择并网时间' },
    form: { type: 'dateTime', order: 3, placeholder: '请选择并网时间', validate: { required: true } }
  },
  {
    label: '开始时间',
    prop: 'startTime',
    search: { hidden: true }
  },
  {
    label: '结束时间',
    prop: 'stopTime',
    search: { hidden: true }
  },
  {
    label: '并网等级',
    prop: 'gridLevel',
    options: 'grid_level',
    form: { type: 'select', order: 4, placeholder: '请选择并网等级', validate: { required: true } }
  },
  {
    label: '电站类型',
    prop: 'stationType',
    options: 'station_type',
    table: { width: 100, slot: true },
    form: { type: 'select', order: 4, hidden: true, placeholder: '请选择类型' }
  },
  {
    label: '状态',
    prop: 'stationStage',
    options: 'station_stage',
    table: { width: 100, slot: true },
    form: { type: 'radio', order: 5, placeholder: '请选择状态', validate: { required: true } }
  },
  {
    label: '地址',
    prop: 'address',
    table: { align: 'left' },
    form: { type: 'input', order: 7, placeholder: '请选择地址', disabled: true, icon: 'icon-weizhi', validate: { required: true } }
  },
  {
    label: '经度',
    prop: 'longitude',
    form: { type: 'input', order: 8, placeholder: '请输入经度', disabled: true }
  },
  {
    label: '纬度',
    prop: 'latitude',
    form: { type: 'input', order: 9, placeholder: '请输入纬度', disabled: true }
  },
  {
    label: '舱体数量',
    prop: 'cabinNum',
    form: { type: 'input', order: 10, placeholder: '请输入舱体数量' }
  },
  {
    label: '额定功率',
    prop: 'ratedPower',
    table: { width: 100 },
    form: { type: 'input', order: 11, placeholder: '请输入额定功率', unit: 'kW', validate: { required: true } }
  },
  {
    label: '装机容量',
    prop: 'installCapacity',
    table: { width: 100 },
    form: { type: 'input', order: 13, placeholder: '请输入装机容量', unit: 'kWh', validate: { required: true } }
  },
  {
    label: '联系人',
    prop: 'contactName',
    form: { type: 'input', order: 14, placeholder: '请输入联系人' }
  },
  {
    label: '联系电话',
    prop: 'contactMobile',
    form: { type: 'input', order: 15, placeholder: '请输入联系电话' }
  },
  {
    label: '日常运维统计',
    prop: 'statisticFlag',
    options: 'statistic_flag',
    form: { type: 'radio', order: 6, placeholder: '请选择日常运维统计', validate: { required: true } }
  },
  {
    label: '电站拓扑类型',
    prop: 'topoType',
    options: 'station_topo',
    form: { type: 'select', order: 16, placeholder: '请选择电站拓扑类型', validate: { required: true } }
  },
  {
    label: 'SN编码',
    prop: 'snCodeList',
    default: [],
    form: {
      type: 'input',
      order: 17,
      slot: true,
      span: 24,
      placeholder: '请输入SN编码',
      validate: {
        required: true,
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
    options: 'voltage_level',
    form: { type: 'select', order: 18, placeholder: '请选择电压等级', validate: { required: true } }
  },
  {
    label: '光伏容量',
    prop: 'pvCapacity',
    table: { width: 100 },
    form: { type: 'input', order: 19, placeholder: '请输入光伏容量', unit: 'kWp', validate: { required: true } }
  },
  {
    label: '光伏额定功率',
    prop: 'pvRatedPower',
    form: { type: 'input', order: 20, placeholder: '请输入光伏额定功率', unit: 'kW', validate: { required: true } }
  },
  {
    label: '用电客户',
    prop: 'customerType',
    options: 'customer_type',
    form: { type: 'select', order: 21, placeholder: '请选择用电客户' }
  },
  {
    label: '省市区域',
    prop: 'regionDivide',
    options: 'region_location',
    form: { type: 'select', order: 22, placeholder: '请选择省市区域', validate: { required: true } }
  },
  {
    label: '用电部制',
    prop: 'electricType',
    options: 'electric_type',
    form: { type: 'select', order: 23, placeholder: '请选择用电部制', validate: { required: true } }
  },
  {
    label: '上网电价',
    prop: 'gridPrice',
    form: { type: 'input', order: 24, placeholder: '请输入上网电价', unit: '元/kWh', validate: { required: true } }
  },
  {
    label: '是否采用机制电价',
    prop: 'isMechanismPrice',
    default: 0,
    form: { type: 'switch', order: 32 }
  },
  {
    label: '是否上网',
    prop: 'isGrid',
    default: 0,
    form: { type: 'switch', order: 33 }
  },
  {
    label: '变压器容量',
    prop: 'transCapacity',
    form: { type: 'input', order: 29, placeholder: '请输入变压器容量', unit: 'kVA', validate: { required: true } }
  },
  {
    label: '变压器数量',
    prop: 'transNum',
    form: { type: 'inputNumber', order: 30, slot: true, placeholder: '请输入变压器数量', validate: { required: true } }
  },
  {
    label: '',
    prop: 'transList',
    default: [],
    form: {
      type: 'input',
      order: 31,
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
  {
    label: '发货批次号',
    prop: 'shipmentNo',
    form: { type: 'input', order: 25, placeholder: '请输入发货批次号' }
  },
  {
    label: '方案版本号',
    prop: 'planVersion',
    form: { type: 'input', order: 26, placeholder: '请输入方案版本号' }
  },
  {
    label: '卡号',
    prop: 'cardNo',
    form: { type: 'input', order: 27, placeholder: '请输入卡号' }
  },
  {
    label: '套餐',
    prop: 'packageType',
    form: { type: 'input', order: 28, placeholder: '请输入套餐' }
  },
  {
    label: '逆变器数量',
    prop: 'inverterNum',
    table: { width: 100 },
    form: { type: 'inputNumber', order: 12, placeholder: '请输入逆变器数量', validate: { required: true } }
  },
  {
    label: '电站logo',
    prop: 'stationLogo',
    form: { type: 'upload', order: 34 }
  },
  {
    label: '操作',
    prop: 'operation',
    table: { width: 200, fixed: 'right', slot: true }
  }
];

export const stationConfig: TableFormConfig = [
  {
    label: '电站数据',
    prop: 'stationData',
    options: 'station_data',
    table: {},
    search: { type: 'select', order: 1, placeholder: '请选择电站数据' },
    form: { type: 'select', order: 1, placeholder: '请选择电站数据', validate: { required: true } }
  },
  {
    label: '充放电数据',
    prop: 'chargingData',
    options: 'charging_data',
    table: {},
    search: { type: 'select', order: 2, placeholder: '请选择充放电数据' },
    form: { type: 'select', order: 2, placeholder: '请选择充放电数据', validate: { required: true } }
  },
  {
    label: '站点拓扑',
    prop: 'stationTopo',
    options: 'station_topo',
    table: {},
    search: { type: 'select', order: 3, placeholder: '请选择站点拓扑' },
    form: { type: 'select', order: 3, placeholder: '请选择站点拓扑', validate: { required: true } }
  },
  {
    label: '实时告警',
    prop: 'liveAlarm',
    options: 'live_alarm',
    table: {},
    search: { type: 'select', order: 4, placeholder: '请选择实时告警' },
    form: { type: 'select', order: 4, placeholder: '请选择实时告警', validate: { required: true } }
  },
  {
    label: '环控数据',
    prop: 'ecData',
    options: 'ec_data',
    table: {},
    search: { type: 'select', order: 5, placeholder: '请选择环控数据' },
    form: { type: 'select', order: 5, placeholder: '请选择环控数据', validate: { required: true } }
  },
  {
    label: '运行曲线',
    prop: 'operateCurve',
    options: 'operate_curve',
    table: {},
    search: { type: 'select', order: 6, placeholder: '请选择运行曲线' },
    form: { type: 'select', order: 6, placeholder: '请选择运行曲线', validate: { required: true } }
  }
];
