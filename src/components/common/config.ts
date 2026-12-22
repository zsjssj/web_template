import type { FormItemRule } from 'element-plus';

// 示例：一个页面仍是一份配置
export type TableColumnAlign = 'left' | 'center' | 'right';
export type TableColumnFixed = boolean | 'left' | 'right';

export type TableFormFieldType =
  | 'input'
  | 'textarea'
  | 'inputNumber'
  | 'select'
  | 'selectMany'
  | 'radio'
  | 'radioGroup'
  | 'switch'
  | 'date'
  | 'dateRange'
  | 'dateTime'
  | 'time'
  | 'cascader'
  | 'treeSelect'
  | 'upload'
  | 'text';

export type FieldOptionValue = string | number | boolean;

export interface FieldOption {
  label: string;
  value: FieldOptionValue;
  disabled?: boolean;
  [key: string]: unknown;
}

// 支持字典 key（如 'station_type'）或静态选项列表
export type FieldOptions = string | readonly FieldOption[];

export interface FieldControlConfig {
  type?: TableFormFieldType;
  /** 覆盖字段顶层 options，供 search/form 单独指定选项 */
  options?: FieldOptions;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  filterable?: boolean;
  multiple?: boolean;
  readonly?: boolean;
  /** input 后缀单位，如 kW、kWh */
  unit?: string;
  icon?: string;
  maxlength?: number;
  minlength?: number;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  rows?: number;
  /** 日期/时间显示格式 */
  format?: string;
  /** 日期/时间绑定值格式 */
  valueFormat?: string;
  attrs?: Record<string, unknown>;
}

export interface TableColumnConfig<Row extends object = Record<string, unknown>> {
  label?: string;
  prop?: Extract<keyof Row, string>;
  type?: 'selection' | 'index' | 'expand';
  width?: string | number;
  minWidth?: string | number;
  align?: TableColumnAlign;
  headerAlign?: TableColumnAlign;
  fixed?: TableColumnFixed;
  sortable?: boolean | 'custom';
  showOverflowTooltip?: boolean;
  slot?: boolean;
  hidden?: boolean;
  formatter?: (row: Row, column: unknown, cellValue: unknown, index: number) => unknown;
  attrs?: Record<string, unknown>;
  /** 多级表头子列 */
  children?: TableColumnConfig<Row>[];
}

export interface TableConfig<Row extends object = Record<string, unknown>> extends TableColumnConfig<Row> {}

export interface SearchConfig extends FieldControlConfig {
  order?: number;
  span?: number;
  slot?: boolean;
  hidden?: boolean;
}

//表单校验触发类型
export type FormValidateTrigger = string | string[];
//表单校验类型
export type FormValidateType = 'required' | 'email' | 'url' | 'number' | 'date' | 'array';
//表单校验配置
export interface FormValidateConfig {
  required?: boolean;
  type?: FormValidateType;
  trigger?: FormValidateTrigger;
  message?: string;
  validator?: FormItemRule['validator'];
  validatorMsg?: string;
  rules?: FormItemRule[];
  email?: boolean;
  emailMsg?: string;
  mobile?: boolean;
  mobileMsg?: string;
  url?: boolean;
  urlMsg?: string;
  number?: boolean;
  numberMsg?: string;
  date?: boolean;
  dateMsg?: string;
  array?: boolean;
  arrayMsg?: string;
  select?: boolean;
  selectMsg?: string;
  min?: number;
  minMsg?: string;
  max?: number;
  maxMsg?: string;
  len?: number;
  lenMsg?: string;
  pattern?: RegExp | string;
  patternMsg?: string;
}

export type FormValidate = FormValidateConfig | FormItemRule[];
export interface FormConfig extends FieldControlConfig {
  order?: number;
  span?: number;
  slot?: boolean;
  hidden?: boolean;
  formLabel?: string;
  validate?: FormValidate;
}

export interface TableForm<Row extends object = Record<string, unknown>, TDefault = unknown> {
  label: string;
  prop: Extract<keyof Row, string>;
  default?: TDefault;
  options?: FieldOptions;
  table?: TableConfig<Row>;
  search?: SearchConfig;
  form?: FormConfig;
}

// 配置是一个数组，这个数组的类型就是 TableFormConfig
export type TableFormConfig<Row extends object = Record<string, unknown>> = Array<TableForm<Row>>;

export function defineTableConfig<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row>): TableFormConfig<Row> {
  return config;
}

export interface NormalizedOption {
  label: string;
  value: any;
  disabled?: boolean;
}

/**
 * 解析字段选项：options 为字符串时从字典中读取，否则使用静态数组
 */
export function resolveFieldOptions(options: FieldOptions | undefined, dict: Record<string, unknown> = {}): any[] {
  if (!options) return [];
  if (typeof options === 'string') {
    const list = dict[options];
    return Array.isArray(list) ? [...list] : [];
  }
  return Array.isArray(options) ? [...options] : [];
}

/**
 * 统一选项结构，兼容 { label, value }、字典项 { dictLabel, dictValue } 以及原始值
 */
export function normalizeFieldOptions(rawOptions: readonly unknown[] = []): NormalizedOption[] {
  return rawOptions.map((item) => {
    if (item && typeof item === 'object') {
      const record = item as Record<string, any>;
      const value = record.value ?? record.dictValue ?? record.id ?? record.code ?? '';
      const label = record.label ?? record.dictLabel ?? record.name ?? String(value);
      return {
        label: String(label),
        value,
        disabled: Boolean(record.disabled)
      };
    }
    return {
      label: String(item),
      value: item
    };
  });
}
