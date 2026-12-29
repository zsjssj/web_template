// 业务封装工具

/**
 * 获取静态资源：如图片，图标等[.png]。半静态资源路径
 * @param path 资源路径，位于src/assets/icons或src/assets/images下，不需要写前缀和后缀
 * @returns 资源的URL地址
 * @example
 * Assets.getAssetsIcons('icon-name') Assets.getAssetsImages('icon-name');
 */
export const Assets = {
  getHomePng(path: string): string {
    return new URL(`../../assets/home/${path}.png`, import.meta.url).href;
  },
  getAboutPng(path: string): string {
    return new URL(`../../assets/about/${path}.png`, import.meta.url).href;
  }
};

export interface FormatUnitReq {
  value: number; //转换的数值
  precision?: number; //转换后的小数点精度
  units: string[]; //转换参考单位【只支持进制尺度为1000的单位】，由小到大排列
}
export const Num = {
  /** 保留小数点后 n 位，toFixed方式转换 */
  keepDecimalPlaces(value: number, digits = 2): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    const safeDigits = Number.isInteger(digits) && digits >= 0 ? digits : 0;
    return Number(value.toFixed(safeDigits));
  },
  /** 进制转换基础函数，换算率默认1000 */
  formatUnit(val: FormatUnitReq, base: number = 1000): [number, string] {
    if (!val.units.length) throw new Error('单位集合不能为空');
    if (typeof val.value !== 'number') throw new Error('值必须是数字');
    if (!val.value || val.value <= 0) return [0, val.units[0]!];
    const i = Math.min(val.units.length - 1, Math.max(0, Math.floor(Math.log(val.value) / Math.log(base))));
    const scaled = val.value / Math.pow(base, i);
    return [Num.keepDecimalPlaces(scaled, val.precision ?? 2), val.units[i]!];
  },
  /** 转换数字字符串为number类型 */
  toNum(v: string | null) {
    return v === '' || v == null ? NaN : Number(v);
  }
};

/** 进制转换类，非实例化调用 */
export const Unit = {
  /** 碳排放单位进制转换 */
  formatWeightCO2(value: number): [number, string] {
    const units = ['kgCO₂', 'tCO₂', 'ktCO₂', 'MtCO₂'];
    return Num.formatUnit({ value, units });
  },
  /** 重量单位进制转换 */
  formatWeight(value: number): [number, string] {
    const units = ['kg', 't', 'kt', 'Mt'];
    return Num.formatUnit({ value, units });
  },
  /** 能耗单位进制转换 */
  formatEnergy(value: number): [number, string] {
    const units = ['kWh', 'MWh', 'GWh', 'TWh'];
    return Num.formatUnit({ value, units });
  },
  /** 功率单位进制转换 */
  formatPower(value: number): [number, string] {
    const units = ['kW', 'MW', 'GW', 'TW'];
    return Num.formatUnit({ value, units });
  },
  /** 金额单位进制转换：转换率：10000 */
  formatMoney(value: number) {
    const units = ['元', '万元', '亿元'];
    return Num.formatUnit({ value, units }, 10000);
  }
};
