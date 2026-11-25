type formatUnitReq = {
  value: number; //转换的数值
  precision?: number; //转换后的小数点精度
  units: string[]; //转换参考单位【只支持进制尺度为1000的单位】，由小到大排列
};
export function formatUnit(val: formatUnitReq): [number, string] {
  if (!val.units.length) throw new Error('单位集合不能为空');
  if (typeof val.value !== 'number') throw new Error('值必须是数字');
  const base = 1000;
  if (!val.value || val.value <= 0) return [0, val.units[0]!];
  const i = Math.min(val.units.length - 1, Math.max(0, Math.floor(Math.log(val.value) / Math.log(base))));
  const scaled = val.value / Math.pow(base, i);
  return [keepDecimalPlaces(scaled, val.precision ?? 2), val.units[i]!];
}

//碳排放单位进制转换
export function formatWeightCO2(value: number): [number, string] {
  const units = ['kgCO₂', 'tCO₂', 'ktCO₂', 'MtCO₂'];
  let req: formatUnitReq = { value, units };
  return formatUnit(req);
}
//重量单位进制转换
export function formatWeight(value: number): [number, string] {
  const units = ['kg', 't', 'kt', 'Mt'];
  let req: formatUnitReq = { value, units };
  return formatUnit(req);
}
//能耗单位进制转换
export function formatEnergy(value: number): [number, string] {
  const units = ['kWh', 'MWh', 'GWh', 'TWh'];
  let req: formatUnitReq = { value, units };
  return formatUnit(req);
}
//功率单位进制转换
export function formatPower(value: number): [number, string] {
  const units = ['kW', 'MW', 'GW', 'TW'];
  let req: formatUnitReq = { value, units };
  return formatUnit(req);
}

// 保留小数点后 n 位
export function keepDecimalPlaces(value: number, digits = 2): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  const safeDigits = Number.isInteger(digits) && digits >= 0 ? digits : 0;
  return Number(value.toFixed(safeDigits));
}
