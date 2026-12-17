/**
 * 传感器操作手册映射常量
 * 来源：Sensor_operation_manual.json
 * 根据 sensorExclusiveType 决定 operation 名称和 params 格式
 *
 * 重要约定：开关动作永远使用同一个 operation（onOperation），
 * 用 params 里的数值表达开/关；这样回显可以统一按 (op + params) 解码，
 * 避免前端因为不同 exclusiveType 写入不同 operation 名而读不回来。
 */

interface SensorOpConfig {
  /** 开关操作对应的 operation（开/关都用它，靠 params 区分） */
  onOperation: string;
  /** 部分设备通过不同 operation 名称区分开/关（如插座的 power_on/power_off） */
  offOperation?: string;
  /** 构建开关 params，clientId 有值则传 */
  buildSwitchParams: (on: boolean, clientId?: string, keyStatus?: any[]) => Record<string, unknown>;
  /** 从一条 action 里解码开关状态；返回 null 表示不是该开关 operation */
  decodeSwitch: (action: Record<string, unknown>) => boolean | null;

  // ── HVAC 控制（按 sensor 类型细化） ──────

  /** 是否有模式控制（制冷/制热/通风/除湿） */
  hasMode: boolean;
  /** 是否有风速控制 */
  hasFan: boolean;
  /** 是否有温度控制 */
  hasTemp: boolean;
  /** 风速 operation 名称 */
  fanOperation: string;
  /** 温度 operation 名称 */
  tempOperation: string;
  /** 构建风速 params，speed 为 UI 值 0自动/1低/2中/3高 */
  buildFanParams: (speed: number) => Record<string, unknown>;
  /** 构建温度 params，temp 为 UI 值 16-30℃ */
  buildTempParams: (temp: number) => Record<string, unknown>;
  /** 从一条 action 里解码风速；返回 null 表示该 action 不是风速 */
  decodeFan: (action: Record<string, unknown>) => number | null;
  /** 从一条 action 里解码温度（UI 单位：℃）；返回 null 表示该 action 不是温度 */
  decodeTemp: (action: Record<string, unknown>) => number | null;
}

/** 默认 HVAC param 构建（value 数组格式，用于 sensorType 21） */
const valueArrayFan = (speed: number) => ({ value: [speed] });
const valueArrayTemp = (temp: number) => ({ value: [temp] });

function byOpAndValueEq(op: string, extract: (params: any) => unknown, onValue: number): SensorOpConfig['decodeSwitch'] {
  return (action) => {
    if (action.operation !== op) return null;
    const v = extract(action.params ?? {});
    if (v === undefined || v === null) return null;
    return Number(v) === onValue;
  };
}

function byOpName(opOn: string, opOff?: string): SensorOpConfig['decodeSwitch'] {
  return (action) => {
    if (action.operation === opOn) return true;
    if (opOff && action.operation === opOff) return false;
    return null;
  };
}

function decodeNumber(op: string, extract: (params: any) => unknown, unitTransform?: (v: number) => number) {
  return (action: Record<string, unknown>) => {
    if (action.operation !== op) return null;
    const v = extract(action.params ?? {});
    if (v === undefined || v === null) return null;
    const n = Number(v);
    if (Number.isNaN(n)) return null;
    return unitTransform ? unitTransform(n) : n;
  };
}

export const SENSOR_OP_MAP: Record<number, SensorOpConfig> = {
  // ─── 21: VRV空调-DPA10 ─────────────────────────────────────────
  //   switch_set(1关/2开)  mode_set(1制冷/2制热/3通风/8除湿)
  //   fan_set(0自动/1低/2中/3高)  temp_set([温度])
  21: {
    onOperation: 'switch_set',
    buildSwitchParams: (on) => ({ value: [on ? 2 : 1] }),
    decodeSwitch: byOpAndValueEq('switch_set', (p: any) => p?.value?.[0], 2),
    hasMode: true,
    hasFan: true,
    hasTemp: true,
    fanOperation: 'fan_set',
    tempOperation: 'temp_set',
    buildFanParams: valueArrayFan,
    buildTempParams: valueArrayTemp,
    decodeFan: decodeNumber('fan_set', (p: any) => p?.value?.[0]),
    decodeTemp: decodeNumber('temp_set', (p: any) => p?.value?.[0])
  },
  // ─── 13: 温控器-精灵智控4G ──────────────────────────────────────
  //   power({value:0关/1开})  fan({fan:0-4})  temp({temp:值×10,50-500})
  //   无 mode_set
  13: {
    onOperation: 'power',
    buildSwitchParams: (on) => ({ value: on ? 1 : 0 }),
    decodeSwitch: byOpAndValueEq('power', (p: any) => p?.value, 1),
    hasMode: true,
    hasFan: true,
    hasTemp: true,
    fanOperation: 'fan',
    tempOperation: 'temp',
    buildFanParams: (speed) => ({ fan: speed }),
    buildTempParams: (temp) => ({ temp: temp * 10 }),
    decodeFan: decodeNumber('fan', (p: any) => p?.fan),
    decodeTemp: decodeNumber(
      'temp',
      (p: any) => p?.temp,
      (v) => v / 10
    )
  },
  // ─── 26: 风柜-vb ──────────────────────────────────────────
  26: {
    onOperation: 'fan_control',
    buildSwitchParams: (on) => ({ value: on ? 2 : 1 }),
    decodeSwitch: byOpAndValueEq('fan_control', (p: any) => p?.value, 2),
    hasMode: false,
    hasFan: false,
    hasTemp: true,
    fanOperation: 'fan',
    tempOperation: 'temp_setpoint',
    buildFanParams: () => ({}),
    buildTempParams: (temp) => ({ value: temp }),
    decodeFan: () => null,
    decodeTemp: decodeNumber('temp_setpoint', (p: any) => p?.value)
  },
  // ─── 12: 插座-路吉通4G ──────────────────────────────────────────
  12: {
    onOperation: 'power_on',
    offOperation: 'power_off',
    buildSwitchParams: () => ({ slotNum: 1 }),
    decodeSwitch: byOpName('power_on', 'power_off'),
    hasMode: false,
    hasFan: false,
    hasTemp: false,
    fanOperation: '',
    tempOperation: '',
    buildFanParams: () => ({}),
    buildTempParams: () => ({}),
    decodeFan: () => null,
    decodeTemp: () => null
  },

  // ─── 15: 开关-智鸟GSCWB-4G ──────────────────────────────────────
  15: {
    onOperation: 'switch',
    buildSwitchParams: (on, clientId, keyStatus) => {
      return { values: on ? keyStatus?.map((_item) => 1) : keyStatus?.map((_item) => 0) };
    },
    decodeSwitch: byOpAndValueEq('switch', (p: any) => p?.values?.[0], 1),
    hasMode: false,
    hasFan: false,
    hasTemp: false,
    fanOperation: '',
    tempOperation: '',
    buildFanParams: () => ({}),
    buildTempParams: () => ({}),
    decodeFan: () => null,
    decodeTemp: () => null
  },
  // ─── 14: 开关-韵石Wifi ──────────────────────────────────────────
  14: {
    onOperation: 'switch_all',
    buildSwitchParams: (on) => ({ value: on ? 1 : 0 }),
    decodeSwitch: byOpAndValueEq('switch_all', (p: any) => p?.value, 1),
    hasMode: false,
    hasFan: false,
    hasTemp: false,
    fanOperation: '',
    tempOperation: '',
    buildFanParams: () => ({}),
    buildTempParams: () => ({}),
    decodeFan: () => null,
    decodeTemp: () => null
  },
  // ─── 22: 断路器-海普发 ───────────────────────────────────────────
  22: {
    onOperation: 'motor',
    buildSwitchParams: (on, clientId) => {
      const p: Record<string, unknown> = { moterOperation: on ? 1 : 2 };
      if (clientId) p.clientId = clientId;
      return p;
    },
    decodeSwitch: byOpAndValueEq('motor', (p: any) => p?.moterOperation, 1),
    hasMode: false,
    hasFan: false,
    hasTemp: false,
    fanOperation: '',
    tempOperation: '',
    buildFanParams: () => ({}),
    buildTempParams: () => ({}),
    decodeFan: () => null,
    decodeTemp: () => null
  },
  // ─── 27: 断路器-君迪 ───────────────────────────────────────────
  27: {
    onOperation: 'switch',
    buildSwitchParams: (on) => ({ value: on ? true : false }),
    decodeSwitch: byOpAndValueEq('switch', (p: any) => p?.value, 1),
    hasMode: false,
    hasFan: false,
    hasTemp: false,
    fanOperation: '',
    tempOperation: '',
    buildFanParams: () => ({}),
    buildTempParams: () => ({}),
    decodeFan: () => null,
    decodeTemp: () => null
  }
};

/** 默认兜底：通用 switch 操作 */
const DEFAULT_OP: SensorOpConfig = {
  onOperation: 'switch',
  buildSwitchParams: (on) => ({ values: [on ? 1 : 0] }),
  decodeSwitch: byOpAndValueEq('switch', (p: any) => p?.values?.[0], 1),
  hasMode: false,
  hasFan: false,
  hasTemp: false,
  fanOperation: '',
  tempOperation: '',
  buildFanParams: () => ({}),
  buildTempParams: () => ({}),
  decodeFan: () => null,
  decodeTemp: () => null
};

export function getSensorOp(exclusiveType: number): SensorOpConfig {
  return SENSOR_OP_MAP[exclusiveType] ?? DEFAULT_OP;
}

/** 根据开关状态获取对应的 operation 名称 */
export function getSwitchOperation(op: SensorOpConfig, on: boolean): string {
  return on ? op.onOperation : (op.offOperation ?? op.onOperation);
}
