/*
定义了一些全局常量，主要用于配置和状态管理.
用于某些需要固定请求参数的地方。
在后端定义的常量改动的情况下，需要同步更新此处的常量定义。此处改动会影响所有使用到的地方。
*/

/**云上与内网判断标识*/
export const ADMIN_URL = 'deepsensing.cn' as const;
/**公司用户中心地址*/
export const USER_CENTER_URL = 'https://deepsensing.cn' as const;

/**
 * 传感器类型枚举
 * @example
 * SENSOR_TTYPE.TEMPERATURE - 1
 */
export enum DEFAULT_SENSOR_TTYPE {
  // /** 温度传感器 */
  // TEMPERATURE = 1,
}

/**
 * 告警等级枚举
 * @example
 * ALARM_LEVEL.I - 1
 */
export enum DEFAULT_ALARM_LEVEL {
  I = 1, //一般级别
  II = 2, //关注级别
  III = 3 //紧急级别
}
/**
 * 告警等级信息映射
 * @example
 * DEFAULT_ALARM_LEVEL_INFO[DEFAULT_ALARM_LEVEL.I] - { title: "一般", color: "#009EFF" }
 */
export const DEFAULT_ALARM_LEVEL_INFO = {
  /** 一般级别 */
  [DEFAULT_ALARM_LEVEL.I]: { title: 'L1一般', color: '#009EFF' },
  /** 关注级别 */
  [DEFAULT_ALARM_LEVEL.II]: { title: 'L2关注', color: '#FF9500' },
  /** 紧急级别 */
  [DEFAULT_ALARM_LEVEL.III]: { title: 'L3危急', color: '#FF3C00' }
};

//告警状态枚举
export enum DEFAULT_ALARM_STATUS {
  NORMAL = 1, //正常
  ALARM = 2, //告警
  OFFLINE = 3 //离线
}

export const DEFAULT_ALARM_STATUS_INFO = {
  /** 正常状态 */
  [DEFAULT_ALARM_STATUS.NORMAL]: { title: '正常', color: '#01CF50' },
  /** 告警状态 */
  [DEFAULT_ALARM_STATUS.ALARM]: { title: '告警', color: '#FF1E00' },
  /** 离线状态 */
  [DEFAULT_ALARM_STATUS.OFFLINE]: { title: '离线', color: '#999' }
};

export enum MODEL_TYPE {
  ply = 1,
  glb = 2
}

//数字孪生的定时器时间间隔，单位毫秒
export const DIGITAL_TWIN_TIMER_INTERVAL = 30_000;

//告警处理code对应操作
export enum ARAM_HANDLE {
  UNDEAL = 0, //未处理
  ELIMINATE = 1, //已消除，摄像头定时任务拍照，消除
  IGNORE = 2, //已忽略
  DEAL = 3, //已处理，人工开启电机，定时任务开启电机
  REVOKE = 4 //误报
}
